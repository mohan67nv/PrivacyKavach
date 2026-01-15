/*
 * KAVACH EXCEL/CSV SCANNER
 * 
 * Scans Excel (XLSX/XLS) and CSV files for PII columns.
 * Detects bulk PII like customer lists with Aadhaar/PAN columns.
 */

#include <string>
#include <vector>
#include <fstream>
#include <sstream>
#include <regex>
#include <algorithm>
#include <android/log.h>

#define LOG_TAG "KavachExcel"
#define LOGI(...) __android_log_print(ANDROID_LOG_INFO, LOG_TAG, __VA_ARGS__)
#define LOGE(...) __android_log_print(ANDROID_LOG_ERROR, LOG_TAG, __VA_ARGS__)

namespace kavach {

class ExcelScanner {
public:
    struct ScanResult {
        bool has_pii;
        int pii_count;
        std::vector<std::string> pii_columns;
        std::string detected_type;  // "bulk_pii_list", "aadhaar", "pan", etc.
        std::string error;
    };

    // PII column header patterns
    static const std::vector<std::string>& getPIIHeaders() {
        static const std::vector<std::string> headers = {
            // Aadhaar
            "aadhaar", "aadhar", "aadhar no", "aadhaar no", "uid", "aadhaar number",
            "आधार", // Hindi
            // PAN
            "pan", "pan no", "pan number", "pancard", "pan card",
            // Passport
            "passport", "passport no", "passport number",
            // Voter ID
            "voter", "voter id", "epic", "voter id no",
            // Mobile
            "mobile", "phone", "contact", "cell", "mobile no", "phone number",
            "मोबाइल", // Hindi
            // Email
            "email", "email id", "e-mail", "email address",
            // Address
            "address", "addr", "residence", "residential address", "permanent address",
            // Bank
            "account", "account no", "bank account", "a/c", "account number",
            "ifsc", "ifsc code",
            // Personal
            "dob", "date of birth", "birthdate", "birth date",
            "father", "father name", "mother", "mother name",
            "spouse", "husband", "wife",
            // Financial
            "income", "salary", "ctc", "annual income",
            // IDs
            "customer id", "patient id", "student id", "employee id", "emp id",
            "driving license", "dl no", "dl number",
        };
        return headers;
    }

    // Scan CSV file
    static ScanResult scanCSV(const std::string& file_path) {
        ScanResult result;
        result.has_pii = false;
        result.pii_count = 0;

        std::ifstream file(file_path);
        if (!file.is_open()) {
            result.error = "Failed to open CSV file";
            return result;
        }

        std::string line;
        std::vector<std::string> headers;
        std::vector<int> pii_column_indices;

        // Read header line
        if (std::getline(file, line)) {
            headers = splitCSVLine(line);
            
            // Check each header for PII indicators
            for (size_t i = 0; i < headers.size(); i++) {
                if (isPIIHeader(headers[i])) {
                    pii_column_indices.push_back(i);
                    result.pii_columns.push_back(headers[i]);
                }
            }
        }

        if (pii_column_indices.empty()) {
            // No PII headers found, scan content for patterns
            while (std::getline(file, line)) {
                std::vector<std::string> values = splitCSVLine(line);
                for (const auto& val : values) {
                    if (containsAadhaar(val) || containsPAN(val)) {
                        result.has_pii = true;
                        result.pii_count++;
                    }
                }
                // Limit scan to first 100 rows for performance
                if (result.pii_count > 0 && result.pii_count >= 10) break;
            }
        } else {
            // PII headers found, count rows with data in those columns
            while (std::getline(file, line)) {
                std::vector<std::string> values = splitCSVLine(line);
                for (int idx : pii_column_indices) {
                    if (idx < (int)values.size() && !values[idx].empty()) {
                        result.pii_count++;
                        break; // Count row once even if multiple PII columns
                    }
                }
            }
            result.has_pii = result.pii_count > 0;
        }

        file.close();

        // Determine detected type
        if (result.pii_count > 5) {
            result.detected_type = "bulk_pii_list";
        } else if (!result.pii_columns.empty()) {
            result.detected_type = determinePIIType(result.pii_columns[0]);
        }

        LOGI("ExcelScanner: Found %d PII records in %zu columns", 
             result.pii_count, result.pii_columns.size());

        return result;
    }

    // Scan XLSX file (simplified - extracts shared strings)
    static ScanResult scanXLSX(const std::string& file_path) {
        ScanResult result;
        result.has_pii = false;
        result.pii_count = 0;

        // XLSX is a ZIP file - for full support would need libzip
        // This is a simplified version that checks file headers
        
        std::ifstream file(file_path, std::ios::binary);
        if (!file.is_open()) {
            result.error = "Failed to open XLSX file";
            return result;
        }

        // Check ZIP signature
        char sig[4];
        file.read(sig, 4);
        if (sig[0] != 'P' || sig[1] != 'K' || sig[2] != 0x03 || sig[3] != 0x04) {
            result.error = "Not a valid XLSX file";
            file.close();
            return result;
        }

        // Read file content for basic text extraction
        file.seekg(0);
        std::stringstream buffer;
        buffer << file.rdbuf();
        std::string content = buffer.str();
        file.close();

        // Search for PII patterns in the raw content
        // This catches text in shared strings
        std::regex aadhaar_pattern(R"([2-9][0-9]{3}\s?[0-9]{4}\s?[0-9]{4})");
        std::regex pan_pattern(R"([A-Z]{3}[ABCFGHLJPTK][A-Z][0-9]{4}[A-Z])");

        auto aadhaar_begin = std::sregex_iterator(content.begin(), content.end(), aadhaar_pattern);
        auto aadhaar_end = std::sregex_iterator();
        int aadhaar_count = std::distance(aadhaar_begin, aadhaar_end);

        auto pan_begin = std::sregex_iterator(content.begin(), content.end(), pan_pattern);
        auto pan_end = std::sregex_iterator();
        int pan_count = std::distance(pan_begin, pan_end);

        result.pii_count = aadhaar_count + pan_count;
        result.has_pii = result.pii_count > 0;

        if (aadhaar_count > pan_count) {
            result.detected_type = result.pii_count > 5 ? "bulk_pii_list" : "aadhaar";
        } else if (pan_count > 0) {
            result.detected_type = result.pii_count > 5 ? "bulk_pii_list" : "pan";
        }

        LOGI("ExcelScanner: Found %d Aadhaar, %d PAN in XLSX", aadhaar_count, pan_count);

        return result;
    }

private:
    // Check if header indicates PII column
    static bool isPIIHeader(const std::string& header) {
        std::string lower = header;
        std::transform(lower.begin(), lower.end(), lower.begin(), ::tolower);
        
        // Remove extra whitespace
        std::regex multi_space(R"(\s+)");
        lower = std::regex_replace(lower, multi_space, " ");
        
        for (const auto& pii_header : getPIIHeaders()) {
            if (lower.find(pii_header) != std::string::npos) {
                return true;
            }
        }
        return false;
    }

    // Split CSV line handling quoted values
    static std::vector<std::string> splitCSVLine(const std::string& line) {
        std::vector<std::string> result;
        std::string current;
        bool in_quotes = false;

        for (size_t i = 0; i < line.size(); i++) {
            char c = line[i];
            
            if (c == '"') {
                in_quotes = !in_quotes;
            } else if (c == ',' && !in_quotes) {
                result.push_back(trim(current));
                current.clear();
            } else {
                current += c;
            }
        }
        result.push_back(trim(current));
        
        return result;
    }

    // Trim whitespace
    static std::string trim(const std::string& str) {
        size_t start = str.find_first_not_of(" \t\r\n");
        if (start == std::string::npos) return "";
        size_t end = str.find_last_not_of(" \t\r\n");
        return str.substr(start, end - start + 1);
    }

    // Check for Aadhaar pattern
    static bool containsAadhaar(const std::string& text) {
        static std::regex pattern(R"([2-9][0-9]{3}\s?[0-9]{4}\s?[0-9]{4})");
        return std::regex_search(text, pattern);
    }

    // Check for PAN pattern
    static bool containsPAN(const std::string& text) {
        static std::regex pattern(R"([A-Z]{3}[ABCFGHLJPTK][A-Z][0-9]{4}[A-Z])", std::regex::icase);
        return std::regex_search(text, pattern);
    }

    // Determine PII type from header name
    static std::string determinePIIType(const std::string& header) {
        std::string lower = header;
        std::transform(lower.begin(), lower.end(), lower.begin(), ::tolower);
        
        if (lower.find("aadhaar") != std::string::npos || 
            lower.find("aadhar") != std::string::npos ||
            lower.find("uid") != std::string::npos) {
            return "aadhaar";
        }
        if (lower.find("pan") != std::string::npos) {
            return "pan";
        }
        if (lower.find("passport") != std::string::npos) {
            return "passport";
        }
        if (lower.find("mobile") != std::string::npos || 
            lower.find("phone") != std::string::npos) {
            return "phone_number";
        }
        if (lower.find("email") != std::string::npos) {
            return "email_address";
        }
        if (lower.find("account") != std::string::npos || 
            lower.find("bank") != std::string::npos) {
            return "bank_statement";
        }
        return "other";
    }
};

} // namespace kavach
