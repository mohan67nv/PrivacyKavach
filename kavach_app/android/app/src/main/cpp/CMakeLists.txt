cmake_minimum_required(VERSION 3.22.1)
project("kavach_native")

set(CMAKE_CXX_STANDARD 17)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

# Source files
add_library(kavach_native SHARED
    native_scanner.cpp
    pdf_extractor.cpp
    excel_scanner.cpp
    crypto_engine.cpp
    jni_bridge.cpp
)

# Find required Android libraries
find_library(log-lib log)
find_library(android-lib android)

# Link libraries
target_link_libraries(kavach_native
    ${log-lib}
    ${android-lib}
)

# Compiler options
target_compile_options(kavach_native PRIVATE
    -O2
    -fvisibility=hidden
    -Wall
    -Wextra
    -Wno-unused-parameter
)

# Include directories
target_include_directories(kavach_native PRIVATE
    ${CMAKE_CURRENT_SOURCE_DIR}
)
