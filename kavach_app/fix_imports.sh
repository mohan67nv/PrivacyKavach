#!/bin/bash

# Remove unused imports
sed -i '/^import.*theme_provider.*;$/d' lib/features/auth/screens/phone_login_screen.dart
sed -i '/^import.*app_theme.*;$/d' lib/features/dashboard/screens/dashboard_router.dart
sed -i '/^import.*auth_service.*;$/d' lib/features/dashboard/screens/dashboard_router.dart
sed -i '/^import.*staff_dashboard_screen.*;$/d' lib/features/dashboard/screens/dashboard_router.dart
sed -i '/^import.*home_screen.*;$/d' lib/features/dashboard/screens/dashboard_router.dart
sed -i '/^import.*dashboard_controller.*;$/d' lib/features/dashboard/screens/home_screen.dart
sed -i '/^import.*theme_provider.*;$/d' lib/features/dashboard/screens/home_screen.dart
sed -i '/^import.*action_grid.*;$/d' lib/features/dashboard/screens/home_screen.dart
sed -i '/^import.*theme_provider.*;$/d' lib/features/dashboard/screens/solo_owner_dashboard_screen.dart
sed -i '/^import.*modern_card.*;$/d' lib/features/dashboard/screens/solo_owner_dashboard_screen.dart
sed -i '/^import.*action_grid.*;$/d' lib/features/dashboard/screens/solo_owner_dashboard_screen.dart

echo "Unused imports removed"
