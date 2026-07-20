# What You Should See in the App (Fresh Install)

**Date**: 2026-07-15 16:25
**Status**: App freshly installed with ALL caches cleared

---

## Bottom Navigation (What Code Says)

According to `app_shell.dart:140-196`, you should see **5 items**:

```
┌─────────┬─────────┬──────────┬───────────┬──────────┐
│  Home   │  Vault  │ Scanner  │ Dashboard │ Profile  │
│  🏠     │  🔒     │   ⊕ FAB │   📊      │   👤     │
└─────────┴─────────┴──────────┴───────────┴──────────┘
```

### The 5 Tabs:
1. **Home** (index 0) - Privacy Status screen
2. **Vault** (index 1) - Vault Overview  
3. **Scanner** (index 2) - CENTER FLOATING ACTION BUTTON (PhonePe style)
4. **Dashboard** (index 3) - Business Dashboard
5. **Profile** (index 4) - Settings/Profile merged

---

## What You Said You're Seeing

> "inbox, vault, center fab 5, more tools"

This does NOT match the current code. The current code has:
- ❌ NO "inbox" tab
- ✅ YES "vault" tab
- ✅ YES center FAB (scanner)
- ❌ NO "more tools" tab

---

## Possible Explanations

### Option 1: You're Looking at a Different Device
- Check if you have multiple devices/emulators
- The old app might be on a different phone

### Option 2: ADB Connected to Wrong Device
```bash
adb devices
```
Should show: `57081FDCQ00BTB	device`

### Option 3: Multiple APKs Installed
- Check if there's another "Kavach" or "Surety" app installed
- Maybe with a different package name

### Option 4: The App Isn't Actually Running
- Force close completely
- Relaunch from app drawer

---

## Diagnostic Steps

### Step 1: Check Which App is Actually Running
```bash
# Get the currently focused app
adb shell dumpsys window windows | grep -E 'mCurrentFocus'
```

Expected output: `mCurrentFocus=Window{... com.kavach.app/com.kavach.app.MainActivity}`

### Step 2: Take a Screenshot
```bash
adb exec-out screencap -p > /tmp/phone_screenshot.png
```

Then check /tmp/phone_screenshot.png to see what's actually on screen

### Step 3: Check if App is Really Running
```bash
# List running apps
adb shell "ps -A | grep kavach"
```

### Step 4: Check Package Name
```bash
# List ALL installed apps with "kavach" or "surety" in name
adb shell pm list packages | grep -i "kavach\|surety"
```

---

## What the Fresh Install SHOULD Show

### On Launch:
1. **Splash screen** (very brief)
2. **Redirects to `/dashboard`** (we can see this in logs ✅)
3. **AppShell loads** with 5-item bottom nav
4. **HomeScreen shows** (Privacy Trust Score card)

### Home Screen Should Have:
- Header with "Privacy Kavach" and shield icon
- Large card with "Privacy Trust Score: 94%"
- 4 quick action cards:
  - Upload
  - DigiLocker
  - Certificates  
  - Scanner
- Recent Activity section

---

## The Bottom Nav Code (Lines 139-196 in app_shell.dart)

```dart
Row(
  mainAxisAlignment: MainAxisAlignment.spaceAround,
  children: [
    _NavItem(
      icon: Icons.home_rounded,
      label: 'Home',
      isActive: currentIndex == 0,
      onTap: () => onTap(0),
    ),
    _NavItem(
      icon: Icons.lock_outline_rounded,
      label: 'Vault',
      isActive: currentIndex == 1,
      onTap: () => onTap(1),
    ),
    // Center Scanner Button (PhonePe Style)
    _ScannerButton(onTap: () => onTap(2)),
    
    _NavItem(
      icon: Icons.dashboard_outlined,
      label: 'Dashboard',
      isActive: currentIndex == 3,
      onTap: () => onTap(3),
    ),
    _NavItem(
      icon: Icons.person_outline_rounded,
      label: 'Profile',
      isActive: currentIndex == 4,
      onTap: () => onTap(4),
    ),
  ],
)
```

**This is what's compiled into the APK!**

---

## Questions to Answer

1. **When you open the app, what's the FIRST screen you see?**
   - Login screen?
   - Dashboard/home?
   - Something else?

2. **How many items are in the bottom navigation bar?**
   - Count them

3. **What do the bottom navigation labels say?** (reading left to right)

4. **Is there a center circular button?**
   - Yes / No

5. **What color is the app?**
   - Green/teal theme?
   - Or different colors?

6. **App name in header?**
   - Does it say "Privacy Kavach" or something else?

---

## Next Actions

Please do ONE of these:

### Option A: Take screenshot via ADB
```bash
adb exec-out screencap -p > ~/phone_screen.png
```
Then look at the image

### Option B: Take photo with another phone
Take a photo of your phone screen showing the app

### Option C: Describe exactly what you see
Reading from top to bottom:
- Header text
- Main content
- Bottom navigation (count items, read labels)

---

**The app installed IS the latest build. But what you're SEEING doesn't match what should be there. We need to figure out WHY.**

