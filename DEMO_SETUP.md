# Demo Setup Guide - Quick Fix for Launch Issues

## Problem Identified
Your app was getting stuck at the beginning screen due to **missing environment variables** causing initialization crashes.

## Fixes Applied

### 1. Environment Configuration (`lib/core/config/env_config.dart`)
- **Changed**: Added fallback demo values for all required environment variables
- **Before**: App crashed with `StateError` when variables were missing
- **After**: App uses demo values if environment variables are not set

### 2. Router Configuration (`lib/app/router.dart`)
- **Changed**: Root path `/` now redirects to `/dashboard` instead of `/auth/login`
- **Reason**: Bypasses authentication for demo purposes

### 3. Supabase Initialization (`lib/main.dart`)
- **Changed**: Wrapped Supabase initialization in try-catch
- **Reason**: Prevents app crash if backend is unavailable during demo

## How to Run the App Now

### Quick Start (Demo Mode)
```bash
cd kavach_app
flutter clean
flutter pub get
flutter run
```

### Production Build (With Real Credentials)
```bash
cd kavach_app
flutter build apk --release \
  --dart-define=SUPABASE_URL=your_actual_url \
  --dart-define=SUPABASE_ANON_KEY=your_actual_key \
  --dart-define=R2_ENDPOINT=your_r2_endpoint \
  --dart-define=R2_BUCKET=your_bucket \
  --dart-define=WHATSAPP_BUSINESS_NUMBER=your_number
```

## What Works in Demo Mode
- ✅ App launches and shows dashboard
- ✅ UI navigation and screens
- ✅ Local features (scanner, vault UI)

## What Requires Real Backend
- ❌ Authentication (bypassed)
- ❌ Cloud storage upload
- ❌ API calls to Supabase functions
- ❌ WhatsApp integration

## For Your Tomorrow's Demo
1. **Option A (Recommended)**: Use the app in demo mode to show UI/UX
2. **Option B**: Set up real Supabase credentials if you need backend features

## Troubleshooting

### If app still crashes:
```bash
# Clear all caches
flutter clean
rm -rf ~/.gradle/caches/

# Rebuild completely
flutter pub get
flutter build apk --debug
```

### To check logs:
```bash
flutter run --verbose
# or
adb logcat | grep -i flutter
```

## Next Steps (Post-Demo)
1. Set up proper environment variable management
2. Create `.env` file support (using flutter_dotenv)
3. Re-enable authentication flow
4. Configure proper Supabase backend

---
**Created**: 2026-07-15
**Purpose**: Emergency fix for demo presentation
