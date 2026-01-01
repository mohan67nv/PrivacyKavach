/*
 * KAVACH JNI BRIDGE
 * 
 * Exports native functions to Kotlin/Java via JNI
 */

#include <jni.h>
#include <string>
#include <android/log.h>
#include "native_scanner.cpp"

#define LOG_TAG "KavachJNI"
#define LOGI(...) __android_log_print(ANDROID_LOG_INFO, LOG_TAG, __VA_ARGS__)
#define LOGE(...) __android_log_print(ANDROID_LOG_ERROR, LOG_TAG, __VA_ARGS__)

extern "C" {

JNIEXPORT void JNICALL
Java_com_kavach_app_NativeBridge_initialize(
    JNIEnv* env, jobject thiz,
    jstring tenant_id, jstring industry, jfloat threshold) {
    
    const char* tid = env->GetStringUTFChars(tenant_id, nullptr);
    const char* ind = env->GetStringUTFChars(industry, nullptr);
    
    kavach::g_scanner = std::make_unique<kavach::KavachScanner>();
    kavach::g_scanner->setTenantContext(tid, ind, threshold);
    
    env->ReleaseStringUTFChars(tenant_id, tid);
    env->ReleaseStringUTFChars(industry, ind);
    
    LOGI("JNI: Scanner initialized");
}

JNIEXPORT jboolean JNICALL
Java_com_kavach_app_NativeBridge_startWatching(
    JNIEnv* env, jobject thiz, jobject callback) {
    
    if (!kavach::g_scanner) {
        LOGE("JNI: Scanner not initialized");
        return JNI_FALSE;
    }
    
    // Set up callback
    JavaVM* jvm;
    env->GetJavaVM(&jvm);
    jobject global_callback = env->NewGlobalRef(callback);
    jclass cls = env->GetObjectClass(callback);
    jmethodID method = env->GetMethodID(cls, "onFileDetected", "(Ljava/lang/String;)V");
    
    if (method == nullptr) {
        LOGE("JNI: Could not find onFileDetected method");
        return JNI_FALSE;
    }
    
    kavach::g_scanner->setCallback(jvm, global_callback, method);
    
    return kavach::g_scanner->start() ? JNI_TRUE : JNI_FALSE;
}

JNIEXPORT void JNICALL
Java_com_kavach_app_NativeBridge_stopWatching(JNIEnv* env, jobject thiz) {
    if (kavach::g_scanner) {
        kavach::g_scanner->stop();
    }
    LOGI("JNI: Scanner stopped");
}

JNIEXPORT void JNICALL
Java_com_kavach_app_NativeBridge_setGalleryScanEnabled(
    JNIEnv* env, jobject thiz, jboolean enabled) {
    
    if (kavach::g_scanner) {
        kavach::g_scanner->setGalleryScanEnabled(enabled == JNI_TRUE);
    }
}

JNIEXPORT jintArray JNICALL
Java_com_kavach_app_NativeBridge_getStats(JNIEnv* env, jobject thiz) {
    jintArray result = env->NewIntArray(2);
    if (kavach::g_scanner) {
        jint stats[2] = {
            kavach::g_scanner->getFilesScanned(),
            kavach::g_scanner->getPIIDetected()
        };
        env->SetIntArrayRegion(result, 0, 2, stats);
    }
    return result;
}

JNIEXPORT jboolean JNICALL
Java_com_kavach_app_NativeBridge_isRunning(JNIEnv* env, jobject thiz) {
    if (kavach::g_scanner) {
        return kavach::g_scanner->isRunning() ? JNI_TRUE : JNI_FALSE;
    }
    return JNI_FALSE;
}

JNIEXPORT void JNICALL
Java_com_kavach_app_NativeBridge_destroy(JNIEnv* env, jobject thiz) {
    if (kavach::g_scanner) {
        kavach::g_scanner->stop();
        kavach::g_scanner.reset();
    }
    LOGI("JNI: Scanner destroyed");
}

} // extern "C"
