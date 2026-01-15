/*
 * KAVACH PDF EXTRACTOR
 * 
 * Extracts text from PDF files for PII detection.
 * Uses a simple PDF text extraction without external libraries.
 */

#include <string>
#include <vector>
#include <fstream>
#include <sstream>
#include <regex>
#include <android/log.h>

#define LOG_TAG "KavachPDF"
#define LOGI(...) __android_log_print(ANDROID_LOG_INFO, LOG_TAG, __VA_ARGS__)
#define LOGE(...) __android_log_print(ANDROID_LOG_ERROR, LOG_TAG, __VA_ARGS__)

namespace kavach {

class PDFExtractor {
public:
    struct ExtractionResult {
        bool success;
        std::string text;
        int page_count;
        std::string error;
    };

    // Extract text from PDF file
    static ExtractionResult extractText(const std::string& file_path) {
        ExtractionResult result;
        result.success = false;
        result.page_count = 0;

        std::ifstream file(file_path, std::ios::binary);
        if (!file.is_open()) {
            result.error = "Failed to open file";
            return result;
        }

        // Read entire file
        std::stringstream buffer;
        buffer << file.rdbuf();
        std::string content = buffer.str();
        file.close();

        // Check PDF signature
        if (content.size() < 5 || content.substr(0, 5) != "%PDF-") {
            result.error = "Not a valid PDF file";
            return result;
        }

        // Extract text between stream and endstream markers
        std::string extracted_text;
        
        // Find all text objects (BT...ET blocks)
        std::regex text_block_regex(R"(BT\s*(.*?)\s*ET)", std::regex::extended);
        std::regex text_content_regex(R"(\((.*?)\)\s*Tj)", std::regex::extended);
        
        std::sregex_iterator iter(content.begin(), content.end(), text_block_regex);
        std::sregex_iterator end;

        while (iter != end) {
            std::string block = (*iter)[1].str();
            
            // Extract Tj (show text) commands
            std::sregex_iterator text_iter(block.begin(), block.end(), text_content_regex);
            while (text_iter != end) {
                std::string text = (*text_iter)[1].str();
                extracted_text += decodeText(text) + " ";
                ++text_iter;
            }
            ++iter;
        }

        // Also try to extract from FlateDecode streams (compressed content)
        // This is simplified - real PDF parsing would use zlib decompression
        std::regex stream_regex(R"(/Length\s+(\d+).*?stream\r?\n(.*?)\r?\nendstream)", 
                                std::regex::extended);
        
        // Count pages
        std::regex page_regex(R"(/Type\s*/Page[^s])");
        std::sregex_iterator page_iter(content.begin(), content.end(), page_regex);
        while (page_iter != end) {
            result.page_count++;
            ++page_iter;
        }

        // Clean up extracted text
        extracted_text = cleanText(extracted_text);

        if (!extracted_text.empty()) {
            result.success = true;
            result.text = extracted_text;
        } else {
            // PDF might be image-based or encrypted
            result.error = "No text content found - may be image-based PDF";
            result.success = true; // Still successful, just no text
        }

        LOGI("PDFExtractor: Extracted %zu chars from %d pages", 
             extracted_text.size(), result.page_count);

        return result;
    }

private:
    // Decode PDF text encoding
    static std::string decodeText(const std::string& encoded) {
        std::string decoded;
        decoded.reserve(encoded.size());

        for (size_t i = 0; i < encoded.size(); i++) {
            if (encoded[i] == '\\' && i + 1 < encoded.size()) {
                switch (encoded[i + 1]) {
                    case 'n': decoded += '\n'; i++; break;
                    case 'r': decoded += '\r'; i++; break;
                    case 't': decoded += '\t'; i++; break;
                    case '(': decoded += '('; i++; break;
                    case ')': decoded += ')'; i++; break;
                    case '\\': decoded += '\\'; i++; break;
                    default:
                        // Octal escape
                        if (encoded[i + 1] >= '0' && encoded[i + 1] <= '7') {
                            int val = 0;
                            int j = 0;
                            while (j < 3 && i + 1 + j < encoded.size() && 
                                   encoded[i + 1 + j] >= '0' && encoded[i + 1 + j] <= '7') {
                                val = val * 8 + (encoded[i + 1 + j] - '0');
                                j++;
                            }
                            decoded += static_cast<char>(val);
                            i += j;
                        } else {
                            decoded += encoded[i + 1];
                            i++;
                        }
                        break;
                }
            } else {
                decoded += encoded[i];
            }
        }
        return decoded;
    }

    // Clean extracted text
    static std::string cleanText(const std::string& text) {
        std::string cleaned;
        cleaned.reserve(text.size());

        for (char c : text) {
            // Keep printable ASCII and Indian language characters
            if ((c >= 32 && c <= 126) ||  // ASCII printable
                c == '\n' || c == '\t' ||
                (unsigned char)c >= 128) {  // Extended chars (for Unicode)
                cleaned += c;
            } else {
                cleaned += ' ';
            }
        }

        // Remove multiple spaces
        std::regex multi_space(R"(\s+)");
        cleaned = std::regex_replace(cleaned, multi_space, " ");

        return cleaned;
    }
};

} // namespace kavach
