#!/bin/bash
# scripts/build_dev.sh
# Development build script with secure credential injection

# Source your local .env if you have one, but NEVER commit it!
if [ -f ".env.local" ]; then
  source .env.local
else
  echo "Warning: .env.local not found. Using placeholder values."
  export SUPABASE_URL="https://dev-ikgkjrewowhpomohrory.supabase.co"
  export SUPABASE_ANON_KEY="dev_key_here"
  export R2_ENDPOINT="https://dev-account.r2.cloudflarestorage.com"
  export R2_BUCKET="kavach-vault-dev"
  export WHATSAPP_BUSINESS_NUMBER="910000000000"
fi

cd kavach_app || exit

flutter run \
  --dart-define=SUPABASE_URL="$SUPABASE_URL" \
  --dart-define=SUPABASE_ANON_KEY="$SUPABASE_ANON_KEY" \
  --dart-define=R2_ENDPOINT="$R2_ENDPOINT" \
  --dart-define=R2_BUCKET="$R2_BUCKET" \
  --dart-define=WHATSAPP_BUSINESS_NUMBER="$WHATSAPP_BUSINESS_NUMBER"
