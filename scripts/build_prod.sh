#!/bin/bash
# scripts/build_prod.sh
# Production build script. Do NOT run this locally unless verifying a release build.
# These variables should be injected by your CI/CD pipeline (e.g., GitHub Actions)

# Ensure required environment variables are set
REQUIRED_VARS=("SUPABASE_URL" "SUPABASE_ANON_KEY" "R2_ENDPOINT" "R2_BUCKET" "WHATSAPP_BUSINESS_NUMBER")
for var in "${REQUIRED_VARS[@]}"; do
  if [ -z "${!var}" ]; then
    echo "ERROR: Missing required environment variable $var"
    exit 1
  fi
done

cd kavach_app || exit

flutter build apk --release \
  --dart-define=SUPABASE_URL="$SUPABASE_URL" \
  --dart-define=SUPABASE_ANON_KEY="$SUPABASE_ANON_KEY" \
  --dart-define=R2_ENDPOINT="$R2_ENDPOINT" \
  --dart-define=R2_BUCKET="$R2_BUCKET" \
  --dart-define=WHATSAPP_BUSINESS_NUMBER="$WHATSAPP_BUSINESS_NUMBER"
