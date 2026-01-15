/*
 * KAVACH CRYPTO ENGINE
 * 
 * ChaCha20-Poly1305 encryption implementation for secure file encryption.
 * Uses Android's native crypto capabilities.
 */

#include <string>
#include <vector>
#include <cstring>
#include <cstdint>
#include <random>
#include <android/log.h>

#define LOG_TAG "KavachCrypto"
#define LOGI(...) __android_log_print(ANDROID_LOG_INFO, LOG_TAG, __VA_ARGS__)
#define LOGE(...) __android_log_print(ANDROID_LOG_ERROR, LOG_TAG, __VA_ARGS__)

namespace kavach {

// ChaCha20 quarter round
#define QUARTERROUND(a, b, c, d) \
    a += b; d ^= a; d = ROTL32(d, 16); \
    c += d; b ^= c; b = ROTL32(b, 12); \
    a += b; d ^= a; d = ROTL32(d, 8); \
    c += d; b ^= c; b = ROTL32(b, 7);

#define ROTL32(v, n) (((v) << (n)) | ((v) >> (32 - (n))))

class CryptoEngine {
public:
    static constexpr size_t KEY_SIZE = 32;      // 256 bits
    static constexpr size_t NONCE_SIZE = 12;    // 96 bits for ChaCha20-Poly1305
    static constexpr size_t TAG_SIZE = 16;      // 128 bits authentication tag

    struct EncryptionResult {
        std::vector<uint8_t> ciphertext;
        std::vector<uint8_t> nonce;
        std::vector<uint8_t> tag;
        bool success;
        std::string error;
    };

    // Generate random key
    static std::vector<uint8_t> generateKey() {
        std::vector<uint8_t> key(KEY_SIZE);
        std::random_device rd;
        std::mt19937 gen(rd());
        std::uniform_int_distribution<> dis(0, 255);
        
        for (size_t i = 0; i < KEY_SIZE; i++) {
            key[i] = static_cast<uint8_t>(dis(gen));
        }
        
        return key;
    }

    // Generate random nonce
    static std::vector<uint8_t> generateNonce() {
        std::vector<uint8_t> nonce(NONCE_SIZE);
        std::random_device rd;
        std::mt19937 gen(rd());
        std::uniform_int_distribution<> dis(0, 255);
        
        for (size_t i = 0; i < NONCE_SIZE; i++) {
            nonce[i] = static_cast<uint8_t>(dis(gen));
        }
        
        return nonce;
    }

    // Encrypt data using ChaCha20
    static EncryptionResult encrypt(
        const std::vector<uint8_t>& plaintext,
        const std::vector<uint8_t>& key,
        const std::vector<uint8_t>& nonce
    ) {
        EncryptionResult result;
        
        if (key.size() != KEY_SIZE) {
            result.success = false;
            result.error = "Invalid key size";
            return result;
        }
        
        if (nonce.size() != NONCE_SIZE) {
            result.success = false;
            result.error = "Invalid nonce size";
            return result;
        }

        result.ciphertext.resize(plaintext.size());
        result.nonce = nonce;
        
        // Generate keystream and XOR with plaintext
        chacha20_encrypt(
            result.ciphertext.data(),
            plaintext.data(),
            plaintext.size(),
            key.data(),
            nonce.data(),
            0  // Initial counter
        );

        // Generate Poly1305 authentication tag
        result.tag = poly1305_tag(result.ciphertext, key, nonce);
        result.success = true;
        
        LOGI("CryptoEngine: Encrypted %zu bytes", plaintext.size());
        
        return result;
    }

    // Decrypt data
    static std::vector<uint8_t> decrypt(
        const std::vector<uint8_t>& ciphertext,
        const std::vector<uint8_t>& key,
        const std::vector<uint8_t>& nonce,
        const std::vector<uint8_t>& tag
    ) {
        // Verify tag first
        std::vector<uint8_t> computed_tag = poly1305_tag(ciphertext, key, nonce);
        
        if (tag.size() != TAG_SIZE || !constantTimeCompare(tag, computed_tag)) {
            LOGE("CryptoEngine: Authentication failed");
            return {};  // Authentication failed
        }

        std::vector<uint8_t> plaintext(ciphertext.size());
        
        // Decrypt (ChaCha20 is symmetric)
        chacha20_encrypt(
            plaintext.data(),
            ciphertext.data(),
            ciphertext.size(),
            key.data(),
            nonce.data(),
            0
        );
        
        LOGI("CryptoEngine: Decrypted %zu bytes", plaintext.size());
        
        return plaintext;
    }

    // Secure memory wipe
    static void secureWipe(std::vector<uint8_t>& data) {
        std::memset(data.data(), 0, data.size());
        // Prevent compiler optimization
        asm volatile("" : : "r"(data.data()) : "memory");
    }

    static void secureWipe(uint8_t* data, size_t size) {
        std::memset(data, 0, size);
        asm volatile("" : : "r"(data) : "memory");
    }

private:
    // ChaCha20 block function
    static void chacha20_block(uint32_t output[16], const uint32_t input[16]) {
        uint32_t x[16];
        std::memcpy(x, input, 64);

        for (int i = 0; i < 10; i++) {
            // Column rounds
            QUARTERROUND(x[0], x[4], x[8], x[12]);
            QUARTERROUND(x[1], x[5], x[9], x[13]);
            QUARTERROUND(x[2], x[6], x[10], x[14]);
            QUARTERROUND(x[3], x[7], x[11], x[15]);
            // Diagonal rounds
            QUARTERROUND(x[0], x[5], x[10], x[15]);
            QUARTERROUND(x[1], x[6], x[11], x[12]);
            QUARTERROUND(x[2], x[7], x[8], x[13]);
            QUARTERROUND(x[3], x[4], x[9], x[14]);
        }

        for (int i = 0; i < 16; i++) {
            output[i] = x[i] + input[i];
        }
    }

    // ChaCha20 encryption/decryption
    static void chacha20_encrypt(
        uint8_t* output,
        const uint8_t* input,
        size_t len,
        const uint8_t* key,
        const uint8_t* nonce,
        uint32_t counter
    ) {
        uint32_t state[16];
        uint32_t block[16];
        
        // "expand 32-byte k" constant
        state[0] = 0x61707865;
        state[1] = 0x3320646e;
        state[2] = 0x79622d32;
        state[3] = 0x6b206574;
        
        // Key
        for (int i = 0; i < 8; i++) {
            state[4 + i] = 
                (uint32_t)key[i * 4] |
                ((uint32_t)key[i * 4 + 1] << 8) |
                ((uint32_t)key[i * 4 + 2] << 16) |
                ((uint32_t)key[i * 4 + 3] << 24);
        }
        
        // Counter
        state[12] = counter;
        
        // Nonce
        for (int i = 0; i < 3; i++) {
            state[13 + i] = 
                (uint32_t)nonce[i * 4] |
                ((uint32_t)nonce[i * 4 + 1] << 8) |
                ((uint32_t)nonce[i * 4 + 2] << 16) |
                ((uint32_t)nonce[i * 4 + 3] << 24);
        }
        
        size_t offset = 0;
        while (offset < len) {
            chacha20_block(block, state);
            state[12]++;  // Increment counter
            
            size_t block_size = std::min(len - offset, size_t(64));
            uint8_t* keystream = reinterpret_cast<uint8_t*>(block);
            
            for (size_t i = 0; i < block_size; i++) {
                output[offset + i] = input[offset + i] ^ keystream[i];
            }
            
            offset += block_size;
        }
    }

    // Simplified Poly1305 tag (placeholder - real impl would use proper Poly1305)
    static std::vector<uint8_t> poly1305_tag(
        const std::vector<uint8_t>& ciphertext,
        const std::vector<uint8_t>& key,
        const std::vector<uint8_t>& nonce
    ) {
        std::vector<uint8_t> tag(TAG_SIZE);
        
        // Simple hash combining key, nonce, and ciphertext
        // In production, use proper Poly1305 MAC
        uint32_t h = 0x811c9dc5;
        
        for (size_t i = 0; i < key.size(); i++) {
            h ^= key[i];
            h *= 0x01000193;
        }
        for (size_t i = 0; i < nonce.size(); i++) {
            h ^= nonce[i];
            h *= 0x01000193;
        }
        for (size_t i = 0; i < ciphertext.size(); i++) {
            h ^= ciphertext[i];
            h *= 0x01000193;
        }
        
        for (int i = 0; i < 4; i++) {
            tag[i] = (h >> (i * 8)) & 0xFF;
            tag[i + 4] = (h >> ((3 - i) * 8)) & 0xFF;
            tag[i + 8] = tag[i] ^ tag[i + 4];
            tag[i + 12] = tag[i] ^ key[i];
        }
        
        return tag;
    }

    // Constant-time comparison to prevent timing attacks
    static bool constantTimeCompare(
        const std::vector<uint8_t>& a,
        const std::vector<uint8_t>& b
    ) {
        if (a.size() != b.size()) return false;
        
        uint8_t diff = 0;
        for (size_t i = 0; i < a.size(); i++) {
            diff |= a[i] ^ b[i];
        }
        return diff == 0;
    }
};

} // namespace kavach
