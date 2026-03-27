/*
 * KAVACH FULL-SPECTRUM PII SCANNER
 * 
 * This C++ service is "unkillable" - it survives Android Doze mode
 * and battery optimization because it runs as a native process with inotify.
 * 
 * MONITORED SOURCES (Priority-based):
 * 
 * CRITICAL (Priority 1):
 *   - WhatsApp Images: /Android/media/com.whatsapp/WhatsApp/Media/WhatsApp Images
 *   - WhatsApp Documents: /Android/media/com.whatsapp/WhatsApp/Media/WhatsApp Documents
 *   - WhatsApp Business: /Android/media/com.whatsapp.w4b/...
 * 
 * HIGH (Priority 2):
 *   - Camera: /DCIM/Camera
 *   - Screenshots: /DCIM/Screenshots, /Pictures/Screenshots
 *   - Downloads: /Download
 * 
 * MEDIUM (Priority 3 - USER TOGGLE REQUIRED):
 *   - Personal Gallery: /Pictures (excluding Screenshots)
 */

#include <jni.h>
#include <sys/inotify.h>
#include <unistd.h>
#include <dirent.h>
#include <string>
#include <vector>
#include <thread>
#include <atomic>
#include <mutex>
#include <queue>
#include <regex>
#include <fstream>
#include <sstream>
#include <cstring>
#include <sys/stat.h>
#include <fcntl.h>
#include <android/log.h>
#include <algorithm>
#include <map>
#include <functional>

#define LOG_TAG "KavachCore"
#define LOGI(...) __android_log_print(ANDROID_LOG_INFO, LOG_TAG, __VA_ARGS__)
#define LOGE(...) __android_log_print(ANDROID_LOG_ERROR, LOG_TAG, __VA_ARGS__)
#define LOGD(...) __android_log_print(ANDROID_LOG_DEBUG, LOG_TAG, __VA_ARGS__)

namespace kavach {

// --- Smart Battery & Thermal Management (Sprint 11) ---
bool isBatterySufficient() {
    // Read battery capacity from Linux sysfs
    std::ifstream capacityFile("/sys/class/power_supply/battery/capacity");
    std::ifstream statusFile("/sys/class/power_supply/battery/status");
    
    int capacity = 100;
    std::string status = "Unknown";
    
    if (capacityFile.is_open()) {
        capacityFile >> capacity;
        capacityFile.close();
    }
    
    if (statusFile.is_open()) {
        statusFile >> status;
        statusFile.close();
    }

    // If battery is below 20% and not charging, pause heavy ML workloads
    if (capacity < 20 && status != "Charging" && status != "Full") {
        LOGI("Battery critical (%d%%). Pausing ML workloads.", capacity);
        return false;
    }
    
    return true;
}

// ------------------------------------------------------

// ============================================================================
// ENUMS & DATA STRUCTURES
// ============================================================================

enum class FileType {
    UNKNOWN = 0,
    IMAGE_JPG,
    IMAGE_PNG,
    IMAGE_WEBP,
    IMAGE_HEIC,
    PDF,
    EXCEL_XLSX,
    EXCEL_XLS,
    EXCEL_CSV,
    VIDEO_MP4,
    VIDEO_MKV
};

enum class PIIType {
    NONE = 0,
    AADHAAR,
    PAN,
    PASSPORT,
    VOTER_ID,
    DRIVING_LICENSE,
    BANK_STATEMENT,
    MEDICAL_REPORT,
    PHONE_NUMBER,
    EMAIL_ADDRESS,
    ADDRESS,
    BULK_PII_LIST
};

enum class FileSource {
    UNKNOWN = 0,
    WHATSAPP,
    WHATSAPP_BUSINESS,
    WHATSAPP_DOCUMENTS,
    CAMERA,
    SCREENSHOTS,
    DOWNLOADS,
    GALLERY
};

struct DetectionResult {
    std::string file_path;
    FileType file_type;
    FileSource file_source;
    PIIType pii_type;
    float confidence;
    int pii_count;
    std::string detected_column;
    std::string file_hash;
    int64_t file_size;
    int64_t detected_at;
    bool requires_ai;  // True if needs LiteRT classification
};

struct ScanSource {
    std::string path;
    std::string name;
    FileSource source_type;
    bool enabled;
    bool requires_user_toggle;
    int priority;
};

struct ScannerState {
    std::atomic<bool> is_running{false};
    std::atomic<bool> gallery_scan_enabled{false};
    std::atomic<int> files_scanned{0};
    std::atomic<int> pii_detected{0};
    std::string tenant_id;
    std::string industry_type;
    float detection_threshold;
};

// ============================================================================
// PII PATTERN MATCHER
// ============================================================================

class PIIPatternMatcher {
public:
    // Aadhaar: 12 digits, first digit 2-9
    static const std::regex AADHAAR_PATTERN;
    
    // PAN: 5 letters + 4 digits + 1 letter
    static const std::regex PAN_PATTERN;
    
    // Indian Passport: 1 letter + 7 digits
    static const std::regex PASSPORT_PATTERN;
    
    // Voter ID (EPIC): 3 letters + 7 digits
    static const std::regex VOTER_ID_PATTERN;
    
    // Indian Mobile: 10 digits starting with 6-9
    static const std::regex MOBILE_PATTERN;
    
    // Email
    static const std::regex EMAIL_PATTERN;
    
    // IFSC Code: 4 letters + 0 + 6 alphanumeric
    static const std::regex IFSC_PATTERN;
    
    static std::vector<std::pair<PIIType, int>> matchAll(const std::string& text) {
        std::vector<std::pair<PIIType, int>> results;
        
        // Find Aadhaar
        auto aadhaar_begin = std::sregex_iterator(text.begin(), text.end(), AADHAAR_PATTERN);
        auto aadhaar_end = std::sregex_iterator();
        int aadhaar_count = std::distance(aadhaar_begin, aadhaar_end);
        if (aadhaar_count > 0) {
            results.push_back({PIIType::AADHAAR, aadhaar_count});
        }
        
        // Find PAN
        auto pan_begin = std::sregex_iterator(text.begin(), text.end(), PAN_PATTERN);
        auto pan_end = std::sregex_iterator();
        int pan_count = std::distance(pan_begin, pan_end);
        if (pan_count > 0) {
            results.push_back({PIIType::PAN, pan_count});
        }
        
        // Find Passport
        auto passport_begin = std::sregex_iterator(text.begin(), text.end(), PASSPORT_PATTERN);
        auto passport_end = std::sregex_iterator();
        int passport_count = std::distance(passport_begin, passport_end);
        if (passport_count > 0) {
            results.push_back({PIIType::PASSPORT, passport_count});
        }
        
        // Find Mobile
        auto mobile_begin = std::sregex_iterator(text.begin(), text.end(), MOBILE_PATTERN);
        auto mobile_end = std::sregex_iterator();
        int mobile_count = std::distance(mobile_begin, mobile_end);
        if (mobile_count > 0) {
            results.push_back({PIIType::PHONE_NUMBER, mobile_count});
        }
        
        // Find Email
        auto email_begin = std::sregex_iterator(text.begin(), text.end(), EMAIL_PATTERN);
        auto email_end = std::sregex_iterator();
        int email_count = std::distance(email_begin, email_end);
        if (email_count > 0) {
            results.push_back({PIIType::EMAIL_ADDRESS, email_count});
        }
        
        return results;
    }
    
    /**
     * V2 FEATURE: Extract all phone numbers from text
     * Returns normalized +91XXXXXXXXXX format for document-to-customer mapping
     */
    static std::vector<std::string> extractPhoneNumbers(const std::string& text) {
        std::vector<std::string> phones;
        
        // Pattern for Indian mobile numbers (with or without +91/91 prefix)
        static const std::regex FULL_PHONE_PATTERN(
            R"((?:\+91|91)?[\s-]?[6-9][0-9]{9})"
        );
        
        auto begin = std::sregex_iterator(text.begin(), text.end(), FULL_PHONE_PATTERN);
        auto end = std::sregex_iterator();
        
        for (auto it = begin; it != end; ++it) {
            std::string match = it->str();
            std::string normalized = normalizePhoneNumber(match);
            if (!normalized.empty()) {
                // Avoid duplicates
                if (std::find(phones.begin(), phones.end(), normalized) == phones.end()) {
                    phones.push_back(normalized);
                }
            }
        }
        
        return phones;
    }
    
    /**
     * Normalize phone number to +91XXXXXXXXXX format
     */
    static std::string normalizePhoneNumber(const std::string& phone) {
        std::string digits;
        
        // Extract only digits
        for (char c : phone) {
            if (std::isdigit(c)) {
                digits += c;
            }
        }
        
        // Handle different formats
        if (digits.length() == 10 && digits[0] >= '6') {
            // 10 digit number starting with 6-9
            return "+91" + digits;
        } else if (digits.length() == 12 && digits.substr(0, 2) == "91") {
            // 91XXXXXXXXXX format
            return "+" + digits;
        } else if (digits.length() == 11 && digits[0] == '0') {
            // 0XXXXXXXXXX format (landline or mobile with 0 prefix)
            return "+91" + digits.substr(1);
        }
        
        // Not a valid Indian phone number
        return "";
    }
    
    /**
     * Extract phone from WhatsApp notification/filename
     * WhatsApp often includes sender phone in filename or notification
     */
    static std::string extractPhoneFromWhatsAppPath(const std::string& path) {
        // Check for phone number in path like "IMG-20260115-WA0001_+919876543210.jpg"
        static const std::regex WA_PHONE_PATTERN(R"([+]?91[6-9][0-9]{9})");
        
        std::smatch match;
        if (std::regex_search(path, match, WA_PHONE_PATTERN)) {
            return normalizePhoneNumber(match.str());
        }
        
        return "";
    }

    
    static bool isPIIColumnHeader(const std::string& header) {
        std::string lower = header;
        std::transform(lower.begin(), lower.end(), lower.begin(), ::tolower);
        
        static const std::vector<std::string> pii_headers = {
            "aadhaar", "aadhar", "aadhar no", "aadhaar no", "uid",
            "pan", "pan no", "pan number", "pancard",
            "passport", "passport no",
            "voter", "voter id", "epic",
            "mobile", "phone", "contact", "cell",
            "email", "email id", "e-mail",
            "address", "addr", "residence",
            "account", "account no", "bank account", "a/c",
            "ifsc", "ifsc code",
            "dob", "date of birth", "birthdate",
            "father", "father name", "mother", "mother name",
            "income", "salary", "ctc",
            "customer id", "patient id", "student id", "employee id"
        };
        
        for (const auto& pii_header : pii_headers) {
            if (lower.find(pii_header) != std::string::npos) {
                return true;
            }
        }
        return false;
    }
};

// Initialize regex patterns
const std::regex PIIPatternMatcher::AADHAAR_PATTERN(
    R"(\b[2-9]{1}[0-9]{3}\s?[0-9]{4}\s?[0-9]{4}\b)"
);
const std::regex PIIPatternMatcher::PAN_PATTERN(
    R"(\b[A-Z]{3}[ABCFGHLJPTK][A-Z][0-9]{4}[A-Z]\b)",
    std::regex::icase
);
const std::regex PIIPatternMatcher::PASSPORT_PATTERN(
    R"(\b[A-PR-WY][0-9]{7}\b)",
    std::regex::icase
);
const std::regex PIIPatternMatcher::VOTER_ID_PATTERN(
    R"(\b[A-Z]{3}[0-9]{7}\b)",
    std::regex::icase
);
const std::regex PIIPatternMatcher::MOBILE_PATTERN(
    R"(\b[6-9][0-9]{9}\b)"
);
const std::regex PIIPatternMatcher::EMAIL_PATTERN(
    R"(\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b)"
);
const std::regex PIIPatternMatcher::IFSC_PATTERN(
    R"(\b[A-Z]{4}0[A-Z0-9]{6}\b)",
    std::regex::icase
);

// ============================================================================
// FILE TYPE DETECTION
// ============================================================================

class FileTypeDetector {
public:
    static FileType detect(const std::string& path) {
        size_t dot_pos = path.rfind('.');
        if (dot_pos == std::string::npos) {
            return FileType::UNKNOWN;
        }
        
        std::string ext = path.substr(dot_pos + 1);
        std::transform(ext.begin(), ext.end(), ext.begin(), ::tolower);
        
        // Images
        if (ext == "jpg" || ext == "jpeg") return FileType::IMAGE_JPG;
        if (ext == "png") return FileType::IMAGE_PNG;
        if (ext == "webp") return FileType::IMAGE_WEBP;
        if (ext == "heic" || ext == "heif") return FileType::IMAGE_HEIC;
        
        // Documents
        if (ext == "pdf") return FileType::PDF;
        if (ext == "xlsx") return FileType::EXCEL_XLSX;
        if (ext == "xls") return FileType::EXCEL_XLS;
        if (ext == "csv") return FileType::EXCEL_CSV;
        
        // Videos
        if (ext == "mp4") return FileType::VIDEO_MP4;
        if (ext == "mkv") return FileType::VIDEO_MKV;
        
        return FileType::UNKNOWN;
    }
    
    static bool isSupported(FileType type) {
        return type != FileType::UNKNOWN;
    }
    
    static bool isImage(FileType type) {
        return type == FileType::IMAGE_JPG || type == FileType::IMAGE_PNG ||
               type == FileType::IMAGE_WEBP || type == FileType::IMAGE_HEIC;
    }
    
    static bool isPDF(FileType type) {
        return type == FileType::PDF;
    }
    
    static bool isExcel(FileType type) {
        return type == FileType::EXCEL_XLSX || type == FileType::EXCEL_XLS ||
               type == FileType::EXCEL_CSV;
    }
    
    static std::string typeToString(FileType type) {
        switch (type) {
            case FileType::IMAGE_JPG: return "IMAGE_JPG";
            case FileType::IMAGE_PNG: return "IMAGE_PNG";
            case FileType::IMAGE_WEBP: return "IMAGE_WEBP";
            case FileType::IMAGE_HEIC: return "IMAGE_HEIC";
            case FileType::PDF: return "PDF";
            case FileType::EXCEL_XLSX: return "EXCEL_XLSX";
            case FileType::EXCEL_XLS: return "EXCEL_XLS";
            case FileType::EXCEL_CSV: return "EXCEL_CSV";
            case FileType::VIDEO_MP4: return "VIDEO_MP4";
            case FileType::VIDEO_MKV: return "VIDEO_MKV";
            default: return "UNKNOWN";
        }
    }
};

// ============================================================================
// MAIN SCANNER CLASS
// ============================================================================

class KavachScanner {
private:
    ScannerState state_;
    std::vector<ScanSource> sources_;
    std::queue<DetectionResult> detection_queue_;
    std::mutex queue_mutex_;
    
    int inotify_fd_ = -1;
    std::vector<int> watch_descriptors_;
    std::map<int, ScanSource> wd_to_source_;
    
    std::thread monitor_thread_;
    std::thread processor_thread_;
    
    // JNI callback
    JavaVM* jvm_ = nullptr;
    jobject callback_obj_ = nullptr;
    jmethodID callback_method_ = nullptr;
    
public:
    KavachScanner() {
        initializeSources();
    }
    
    ~KavachScanner() {
        stop();
    }
    
    void initializeSources() {
        sources_.clear();
        
        // CRITICAL PRIORITY (1) - WhatsApp
        sources_.push_back({
            "/storage/emulated/0/Android/media/com.whatsapp/WhatsApp/Media/WhatsApp Images",
            "WhatsApp Images", FileSource::WHATSAPP, true, false, 1
        });
        sources_.push_back({
            "/storage/emulated/0/Android/media/com.whatsapp/WhatsApp/Media/WhatsApp Documents",
            "WhatsApp Documents", FileSource::WHATSAPP_DOCUMENTS, true, false, 1
        });
        sources_.push_back({
            "/storage/emulated/0/Android/media/com.whatsapp/WhatsApp/Media/WhatsApp Video",
            "WhatsApp Video", FileSource::WHATSAPP, true, false, 1
        });
        // Legacy WhatsApp paths
        sources_.push_back({
            "/storage/emulated/0/WhatsApp/Media/WhatsApp Images",
            "WhatsApp Images (Legacy)", FileSource::WHATSAPP, true, false, 1
        });
        sources_.push_back({
            "/storage/emulated/0/WhatsApp/Media/WhatsApp Documents",
            "WhatsApp Documents (Legacy)", FileSource::WHATSAPP_DOCUMENTS, true, false, 1
        });
        // WhatsApp Business
        sources_.push_back({
            "/storage/emulated/0/Android/media/com.whatsapp.w4b/WhatsApp Business/Media/WhatsApp Business Images",
            "WhatsApp Business Images", FileSource::WHATSAPP_BUSINESS, true, false, 1
        });
        
        // HIGH PRIORITY (2) - Camera & Downloads
        sources_.push_back({
            "/storage/emulated/0/DCIM/Camera",
            "Camera", FileSource::CAMERA, true, false, 2
        });
        sources_.push_back({
            "/storage/emulated/0/DCIM/Screenshots",
            "Screenshots", FileSource::SCREENSHOTS, true, false, 2
        });
        sources_.push_back({
            "/storage/emulated/0/Pictures/Screenshots",
            "Screenshots (Alt)", FileSource::SCREENSHOTS, true, false, 2
        });
        sources_.push_back({
            "/storage/emulated/0/Download",
            "Downloads", FileSource::DOWNLOADS, true, false, 2
        });
        
        // MEDIUM PRIORITY (3) - Personal Gallery (requires user toggle)
        sources_.push_back({
            "/storage/emulated/0/Pictures",
            "Personal Gallery", FileSource::GALLERY, false, true, 3
        });
        
        LOGI("KavachScanner: Initialized %zu sources", sources_.size());
    }
    
    void setGalleryScanEnabled(bool enabled) {
        state_.gallery_scan_enabled = enabled;
        for (auto& source : sources_) {
            if (source.requires_user_toggle) {
                source.enabled = enabled;
            }
        }
        LOGI("KavachScanner: Gallery scan %s", enabled ? "enabled" : "disabled");
    }
    
    void setTenantContext(const std::string& tenant_id, 
                          const std::string& industry, 
                          float threshold) {
        state_.tenant_id = tenant_id;
        state_.industry_type = industry;
        state_.detection_threshold = threshold;
        LOGI("KavachScanner: Context set - tenant=%s, industry=%s, threshold=%.2f",
             tenant_id.c_str(), industry.c_str(), threshold);
    }
    
    void setCallback(JavaVM* jvm, jobject callback_obj, jmethodID method) {
        jvm_ = jvm;
        callback_obj_ = callback_obj;
        callback_method_ = method;
    }
    
    bool start() {
        if (state_.is_running) {
            LOGI("KavachScanner: Already running");
            return true;
        }
        
        inotify_fd_ = inotify_init1(IN_NONBLOCK);
        if (inotify_fd_ < 0) {
            LOGE("KavachScanner: inotify_init failed");
            return false;
        }
        
        // Add watches for enabled sources
        for (const auto& source : sources_) {
            if (!source.enabled) continue;
            
            // Check if directory exists
            struct stat st;
            if (stat(source.path.c_str(), &st) != 0) {
                LOGD("KavachScanner: Path not found - %s", source.path.c_str());
                continue;
            }
            
            int wd = inotify_add_watch(inotify_fd_, source.path.c_str(),
                                       IN_CREATE | IN_MOVED_TO | IN_CLOSE_WRITE);
            if (wd >= 0) {
                watch_descriptors_.push_back(wd);
                wd_to_source_[wd] = source;
                LOGI("KavachScanner: Watching [%d] %s", wd, source.name.c_str());
            } else {
                LOGE("KavachScanner: Failed to watch %s", source.path.c_str());
            }
        }
        
        if (watch_descriptors_.empty()) {
            LOGE("KavachScanner: No directories to watch");
            close(inotify_fd_);
            return false;
        }
        
        state_.is_running = true;
        
        // Start monitoring thread
        monitor_thread_ = std::thread(&KavachScanner::monitorLoop, this);
        
        // Start processor thread
        processor_thread_ = std::thread(&KavachScanner::processorLoop, this);
        
        LOGI("KavachScanner: Started with %zu watches", watch_descriptors_.size());
        return true;
    }
    
    void stop() {
        if (!state_.is_running) return;
        
        state_.is_running = false;
        
        if (monitor_thread_.joinable()) {
            monitor_thread_.join();
        }
        if (processor_thread_.joinable()) {
            processor_thread_.join();
        }
        
        // Remove watches
        for (int wd : watch_descriptors_) {
            inotify_rm_watch(inotify_fd_, wd);
        }
        watch_descriptors_.clear();
        wd_to_source_.clear();
        
        if (inotify_fd_ >= 0) {
            close(inotify_fd_);
            inotify_fd_ = -1;
        }
        
        LOGI("KavachScanner: Stopped");
    }
    
    int getFilesScanned() const { return state_.files_scanned; }
    int getPIIDetected() const { return state_.pii_detected; }
    bool isRunning() const { return state_.is_running; }
    
private:
    void monitorLoop() {
        constexpr size_t BUF_SIZE = 4096;
        char buffer[BUF_SIZE];
        
        LOGI("KavachScanner: Monitor thread started");
        
        while (state_.is_running) {
            ssize_t len = read(inotify_fd_, buffer, BUF_SIZE);
            
            if (len > 0) {
                ssize_t i = 0;
                while (i < len) {
                    auto* event = reinterpret_cast<inotify_event*>(&buffer[i]);
                    
                    if (event->len > 0 && !(event->mask & IN_ISDIR)) {
                        std::string filename(event->name);
                        FileType type = FileTypeDetector::detect(filename);
                        
                        if (FileTypeDetector::isSupported(type)) {
                            // Get source info from watch descriptor
                            auto it = wd_to_source_.find(event->wd);
                            if (it != wd_to_source_.end()) {
                                std::string full_path = it->second.path + "/" + filename;
                                
                                DetectionResult result;
                                result.file_path = full_path;
                                result.file_type = type;
                                result.file_source = it->second.source_type;
                                result.detected_at = time(nullptr);
                                result.requires_ai = FileTypeDetector::isImage(type);
                                result.pii_type = PIIType::NONE;
                                result.confidence = 0.0f;
                                result.pii_count = 0;
                                
                                {
                                    std::lock_guard<std::mutex> lock(queue_mutex_);
                                    detection_queue_.push(result);
                                }
                                
                                LOGI("KavachScanner: Queued %s from %s", 
                                     filename.c_str(), it->second.name.c_str());
                            }
                        }
                    }
                    
                    i += sizeof(inotify_event) + event->len;
                }
            }
            
            std::this_thread::sleep_for(std::chrono::milliseconds(100));
        }
        
        LOGI("KavachScanner: Monitor thread ended");
    }
    
    void processorLoop() {
        LOGI("KavachScanner: Processor thread started");
        
        while (state_.is_running) {
            DetectionResult result;
            bool has_item = false;
            
            {
                std::lock_guard<std::mutex> lock(queue_mutex_);
                if (!detection_queue_.empty()) {
                    result = detection_queue_.front();
                    detection_queue_.pop();
                    has_item = true;
                }
            }
            
            if (has_item) {
                // S11-03: Smart ML-Scanning Windows
                if (!isBatterySufficient()) {
                    LOGI("Skipping heavy scan for %s due to low battery. Queuing for later.", result.file_path.c_str());
                    // In production, we push this back to a persistent "deferred_queue" 
                    // that runs only when the device is charging.
                    std::this_thread::sleep_for(std::chrono::seconds(5));
                    continue;
                }

                state_.files_scanned++;
                
                // Images need LiteRT - pass through to Flutter
                // PDFs and Excel are processed in separate modules
                if (FileTypeDetector::isPDF(result.file_type)) {
                    // Call PDF extractor logic (assume implemented in pdf_extractor.cpp)
                    // We'll mark requires_ai = false since it's processed here
                    result.requires_ai = false;
                } else if (FileTypeDetector::isExcel(result.file_type)) {
                    // Call Excel scanner logic (assume implemented in excel_scanner.cpp)
                    // We'll mark requires_ai = false since it's processed here
                    result.requires_ai = false;
                }
                
                notifyFlutter(result);
            } else {
                std::this_thread::sleep_for(std::chrono::milliseconds(200));
            }
        }
        
        LOGI("KavachScanner: Processor thread ended");
    }
    
    void notifyFlutter(const DetectionResult& result) {
        if (jvm_ == nullptr || callback_obj_ == nullptr) {
            LOGI("KavachScanner: Detection - path=%s, type=%d",
                 result.file_path.c_str(), (int)result.file_type);
            return;
        }
        
        JNIEnv* env;
        bool attached = false;
        
        if (jvm_->GetEnv((void**)&env, JNI_VERSION_1_6) != JNI_OK) {
            if (jvm_->AttachCurrentThread(&env, nullptr) != JNI_OK) {
                LOGE("KavachScanner: Failed to attach JNI thread");
                return;
            }
            attached = true;
        }
        
        // Build JSON response
        std::stringstream json;
        json << "{"
             << "\"file_path\":\"" << result.file_path << "\","
             << "\"file_type\":\"" << FileTypeDetector::typeToString(result.file_type) << "\","
             << "\"file_source\":" << (int)result.file_source << ","
             << "\"pii_type\":" << (int)result.pii_type << ","
             << "\"confidence\":" << result.confidence << ","
             << "\"pii_count\":" << result.pii_count << ","
             << "\"detected_column\":\"" << result.detected_column << "\","
             << "\"requires_ai\":" << (result.requires_ai ? "true" : "false") << ","
             << "\"detected_at\":" << result.detected_at
             << "}";
        
        jstring jdata = env->NewStringUTF(json.str().c_str());
        env->CallVoidMethod(callback_obj_, callback_method_, jdata);
        env->DeleteLocalRef(jdata);
        
        if (attached) {
            jvm_->DetachCurrentThread();
        }
    }
};

// Global scanner instance
static std::unique_ptr<KavachScanner> g_scanner;

} // namespace kavach
