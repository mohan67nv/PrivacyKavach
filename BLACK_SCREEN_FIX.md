# CRITICAL: Black Screen Issue - Emergency Fix

**Date**: 2026-07-15 16:27
**Status**: APP SHOWS COMPLETELY BLACK SCREEN
**Urgency**: CRITICAL - Demo tomorrow

---

## Problem

Your app is:
- ✅ **Installing successfully**
- ✅ **Running (process is active)**
- ✅ **Router working** (logs show redirect to /dashboard)
- ❌ **SHOWING COMPLETELY BLACK SCREEN**

## Likely Cause

The app is rendering but something is making everything invisible. Most likely:

1. **Theme issue** - Dark theme with black text on black background
2. **Provider error** - A provider is failing and widgets aren't building
3. **Missing assets** - Fonts or assets causing rendering to fail
4. **Flutter engine issue** - Impeller rendering problem

---

## Emergency Fix Strategy

Since you have a demo TOMORROW, we need to try the fastest solution first.

### Option 1: Try the January APK (FASTEST - 5 minutes)

If you still have the old January APK that was working:

```bash
# Find the old APK
find ~ -name "*.apk" -type f -mtime +30 | grep -i kavach

# Install it
adb install -r /path/to/old/app-debug.apk
```

**This gives you SOMETHING working for tomorrow's demo.**

### Option 2: Disable Custom Theme (15 minutes)

The theme system might be broken. Let's use Flutter's default Material theme:

**File**: `kavach_app/lib/app/app.dart`

Change this line:
```dart
theme: themeData,  // REMOVE THIS
```

To:
```dart
theme: ThemeData.light(),  // USE DEFAULT
```

Then rebuild and install.

### Option 3: Simplify to Minimal App (30 minutes)

Create a minimal version that just works:

**File**: `kavach_app/lib/main_minimal.dart`
```dart
import 'package:flutter/material.dart';

void main() {
  runApp(const MinimalKavachApp());
}

class MinimalKavachApp extends StatelessWidget {
  const MinimalKavachApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'Privacy Kavach',
      theme: ThemeData.light(),
      home: const MinimalHome(),
    );
  }
}

class MinimalHome extends StatelessWidget {
  const MinimalHome({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Privacy Kavach'),
        backgroundColor: Colors.teal,
      ),
      body: Center(
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            const Icon(Icons.shield, size: 100, color: Colors.teal),
            const SizedBox(height: 20),
            const Text(
              'Privacy Kavach',
              style: TextStyle(fontSize: 24, fontWeight: FontWeight.bold),
            ),
            const SizedBox(height: 10),
            const Text('DPDP Compliance Shield'),
          ],
        ),
      ),
    );
  }
}
```

Then build with:
```bash
flutter build apk --debug --target=lib/main_minimal.dart
```

---

## What to Do RIGHT NOW

1. **Check your phone physically**:
   - Is the screen actually on?
   - Is it showing the lock screen?
   - Tap the screen - does anything happen?

2. **Try these ADB commands**:
   ```bash
   # Wake up the phone
   adb shell input keyevent KEYCODE_WAKEUP
   
   # Go home
   adb shell input keyevent KEYCODE_HOME
   
   # Open apps drawer
   adb shell input keyevent KEYCODE_APP_SWITCH
   
   # Find and tap Kavach in the list
   ```

3. **Look for the OLD APK** that was working in January:
   ```bash
   find ~/MNVProjects -name "*.apk" -type f | grep -i kavach
   find ~/Downloads -name "*.apk" -type f
   ```

---

## Nuclear Option: Web Demo (SAFEST for tomorrow)

If the mobile app won't work, use the web dashboard:

```bash
cd /home/mnvgowda/MNVProjects/PrivacyKavach/kavach-dashboard
npm run dev
```

Then demo from your laptop browser. Say: *"Here's the business dashboard - the mobile app is for field teams."*

---

## My Recommendations

**For TOMORROW's demo** (in order of safety):

1. ⭐ **SAFEST**: Find and use the old January APK
2. ⭐ **FAST**: Try Option 2 (default theme)
3. ⭐ **BACKUP**: Use web dashboard instead

**For AFTER the demo** (proper fix):

1. Debug why the theme/rendering is broken
2. Fix the provider issues
3. Test thoroughly before next demo

---

## Quick Commands to Try NOW

```bash
# 1. Try to find old working APK
find ~ -name "app-*.apk" -mtime +20 2>/dev/null | head -10

# 2. Check if there's a backup
ls -lht ~/MNVProjects/PrivacyKavach/kavach_app/build/app/outputs/flutter-apk/

# 3. Try default theme fix
cd /home/mnvgowda/MNVProjects/PrivacyKavach/kavach_app

# Backup current app.dart
cp lib/app/app.dart lib/app/app.dart.backup

# Quick fix - use default theme
sed -i 's/theme: themeData,/theme: ThemeData.light(),/' lib/app/app.dart

# Rebuild
flutter build apk --debug

# Install
adb install -r build/app/outputs/flutter-apk/app-debug.apk
```

---

## The Reality

With a demo TOMORROW, you need **something that works**, not something perfect. 

**The black screen is a critical bug** that needs proper debugging, but that takes hours/days.

**For tomorrow**: Get the old working APK or use the web dashboard.

**For next week**: We'll fix this properly.

---

**Status**: Waiting for you to tell me which option you want to try.

