#!/bin/bash

# Emergency Install Script for Kavach App Demo
# Created: 2026-07-15
# Purpose: Quick install for tomorrow's demo

set -e

echo "========================================"
echo "  Kavach App - Emergency Install"
echo "========================================"
echo ""

# Check if device is connected
if ! adb devices | grep -q "device$"; then
    echo "❌ ERROR: No Android device connected!"
    echo ""
    echo "Please:"
    echo "1. Connect your Android phone via USB"
    echo "2. Enable USB Debugging in Developer Options"
    echo "3. Accept the USB debugging authorization on your phone"
    echo ""
    exit 1
fi

echo "✅ Device connected"
echo ""

# Navigate to app directory
cd "$(dirname "$0")/kavach_app"

echo "🧹 Cleaning previous builds..."
flutter clean > /dev/null 2>&1

echo "📦 Getting dependencies..."
flutter pub get > /dev/null 2>&1

echo "🔨 Building APK (this may take 2-3 minutes)..."
flutter build apk --debug

if [ ! -f "build/app/outputs/flutter-apk/app-debug.apk" ]; then
    echo "❌ Build failed! APK not found."
    exit 1
fi

echo "✅ Build successful!"
echo ""

echo "📱 Installing on device..."
adb install -r build/app/outputs/flutter-apk/app-debug.apk

if [ $? -eq 0 ]; then
    echo ""
    echo "========================================"
    echo "  ✅ Installation Complete!"
    echo "========================================"
    echo ""
    echo "The app is now installed on your device."
    echo "You can launch it from your app drawer."
    echo ""
    echo "App will run in DEMO MODE:"
    echo "  ✅ UI/UX fully functional"
    echo "  ⚠️  Backend features require credentials"
    echo ""
else
    echo "❌ Installation failed!"
    echo ""
    echo "Try manually installing:"
    echo "  adb install -r build/app/outputs/flutter-apk/app-debug.apk"
    echo ""
    exit 1
fi
