-- Migration: Purpose Catalog and Consent Templates (PK-BLG-014)

CREATE TABLE data_principals (
    phone_number text PRIMARY KEY,
    preferred_language text DEFAULT 'en',
    created_at timestamptz DEFAULT now()
);

CREATE TABLE purpose_catalog (
    code text PRIMARY KEY,
    description text NOT NULL,
    requires_explicit_consent boolean DEFAULT true,
    created_at timestamptz DEFAULT now()
);

CREATE TABLE consent_templates (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    purpose_code text REFERENCES purpose_catalog(code) ON DELETE CASCADE,
    language_code text NOT NULL,
    template_text text NOT NULL,
    UNIQUE(purpose_code, language_code)
);

-- Seed Data Principals (Empty to start, will auto-populate as we interact)

-- Seed Purpose Catalog
INSERT INTO purpose_catalog (code, description, requires_explicit_consent) VALUES
    ('ONBOARDING_KYC', 'Identity Verification and KYC compliance.', true),
    ('HEALTH_RECORDS', 'Processing of medical records and prescriptions.', true),
    ('MARKETING', 'Promotional communications and personalized offers.', true),
    ('EMPLOYMENT', 'Background checks and employment processing.', true),
    ('FINANCIAL_SCORING', 'Credit scoring and loan eligibility checks.', true);

-- Seed Consent Templates (en, hi, kn, ta, te)
INSERT INTO consent_templates (purpose_code, language_code, template_text) VALUES
    ('ONBOARDING_KYC', 'en', 'Kavach: We need your consent for Identity Verification (KYC). Please review the terms at {{PORTAL_URL}} and reply YES to approve.'),
    ('ONBOARDING_KYC', 'hi', 'कवच: हमें पहचान सत्यापन (KYC) के लिए आपकी सहमति चाहिए। कृपया {{PORTAL_URL}} पर नियम देखें और हाँ (YES) में उत्तर दें।'),
    ('ONBOARDING_KYC', 'kn', 'ಕವಚ: ಗುರುತಿನ ಪರಿಶೀಲನೆಗೆ (KYC) ನಿಮ್ಮ ಸಮ್ಮತಿ ಅಗತ್ಯವಿದೆ. ದಯವಿಟ್ಟು {{PORTAL_URL}} ನಲ್ಲಿ ನಿಯಮಗಳನ್ನು ಪರಿಶೀಲಿಸಿ ಮತ್ತು YES ಎಂದು ಉತ್ತರಿಸಿ.'),
    ('ONBOARDING_KYC', 'ta', 'கவாச்: அடையாள சரிபார்ப்பிற்கு (KYC) உங்கள் ஒப்புதல் தேவை. {{PORTAL_URL}} இல் விதிகளை மதிப்பாய்வு செய்து YES என பதிலளிக்கவும்.'),
    ('ONBOARDING_KYC', 'te', 'కవచ్: గుర్తింపు ధృవీకరణ (KYC) కోసం మాకు మీ సమ్మతి అవసరం. దయచేసి {{PORTAL_URL}} లో నిబంధనలను సమీక్షించి YES అని ప్రత్యుత్తరం ఇవ్వండి.'),
    
    ('HEALTH_RECORDS', 'en', 'Kavach: A provider is requesting access to your Medical Records for treatment. Review at {{PORTAL_URL}} and reply YES to authorize.'),
    ('MARKETING', 'en', 'Kavach: Would you like to receive promotional offers and updates? Reply YES to opt-in or NO to decline. Manage preferences at {{PORTAL_URL}}.');

-- RLS Policies
ALTER TABLE data_principals ENABLE ROW LEVEL SECURITY;
ALTER TABLE purpose_catalog ENABLE ROW LEVEL SECURITY;
ALTER TABLE consent_templates ENABLE ROW LEVEL SECURITY;

-- Allow edge functions and authenticated backend to read purposes and templates
CREATE POLICY "Public read for purpose_catalog" ON purpose_catalog FOR SELECT USING (true);
CREATE POLICY "Public read for consent_templates" ON consent_templates FOR SELECT USING (true);

-- Allow upserting data_principals from the edge functions
CREATE POLICY "Edge functions can manage data_principals" ON data_principals FOR ALL USING (true);
