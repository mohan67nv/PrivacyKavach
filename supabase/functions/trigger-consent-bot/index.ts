// Follow this setup guide to integrate the Deno language server with your editor:
// https://deno.land/manual/getting_started/setup_your_environment
// This enables autocomplete, go to definition, etc.

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

import { requireAuth } from "../_shared/auth.ts";

const GUPSHUP_API_URL = "https://api.gupshup.io/sm/api/v1/msg";
const GUPSHUP_API_KEY = Deno.env.get("GUPSHUP_API_KEY")!;
const WHATSAPP_BUSINESS_NUMBER = Deno.env.get("WHATSAPP_BUSINESS_NUMBER")!;
const HASH_SALT = Deno.env.get("HASH_SALT") || "kavach-default-salt";
const SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

// Message templates in multiple languages
const TEMPLATES: Record<
    string,
    {
        greeting: string;
        message: string;
        buttons: string[];
        confirm_granted: string;
    }
> = {
    hi: {
        greeting: "नमस्ते {name}!",
        message:
            "आपका दस्तावेज़ ({doc_type}) {business} द्वारा प्राप्त किया गया है और सुरक्षित Vault में एन्क्रिप्ट करके रखा गया है। DPDP अधिनियम 2023 के तहत आपकी सहमति आवश्यक है।",
        buttons: ["✓ सहमत हूं", "📋 विवरण", "🗑️ हटाएं"],
        confirm_granted: "धन्यवाद! आपकी सहमति दर्ज कर ली गई है।",
    },
    en: {
        greeting: "Hello {name}!",
        message:
            "Your document ({doc_type}) has been received by {business} and encrypted in a secure Vault. Your consent is required under DPDP Act 2023.",
        buttons: ["✓ I Agree", "📋 Details", "🗑️ Delete"],
        confirm_granted: "Thank you! Your consent has been recorded.",
    },
    kn: {
        greeting: "ನಮಸ್ಕಾರ {name}!",
        message:
            "ನಿಮ್ಮ ಡಾಕ್ಯುಮೆಂಟ್ ({doc_type}) {business} ಸ್ವೀಕರಿಸಿದೆ ಮತ್ತು ಸುರಕ್ಷಿತ Vault ನಲ್ಲಿ ಎನ್‌ಕ್ರಿಪ್ಟ್ ಮಾಡಲಾಗಿದೆ।",
        buttons: ["✓ ಒಪ್ಪುತ್ತೇನೆ", "📋 ವಿವರಗಳು", "🗑️ ಅಳಿಸಿ"],
        confirm_granted: "ಧನ್ಯವಾದಗಳು! ನಿಮ್ಮ ಒಪ್ಪಿಗೆ ದಾಖಲಾಗಿದೆ.",
    },
    ta: {
        greeting: "வணக்கம் {name}!",
        message:
            "உங்கள் ஆவணம் ({doc_type}) {business} பெறப்பட்டு பாதுகாப்பான Vault-ல் என்கிரிப்ட் செய்யப்பட்டுள்ளது।",
        buttons: ["✓ ஒப்புக்கொள்கிறேன்", "📋 விவரங்கள்", "🗑️ நீக்கு"],
        confirm_granted: "நன்றி! உங்கள் சம்மதம் பதிவு செய்யப்பட்டது.",
    },
    te: {
        greeting: "నమస్కారం {name}!",
        message:
            "మీ డాక్యుమెంట్ ({doc_type}) {business} అందుకుంది మరియు సురక్షిత Vault లో ఎన్‌క్రిప్ట్ చేయబడింది.",
        buttons: ["✓ అంగీకరిస్తున్నాను", "📋 వివరాలు", "🗑️ తొలగించు"],
        confirm_granted: "ధన్యవాదాలు! మీ అంగీకారం నమోదు చేయబడింది.",
    },
};

// Document type translations
const DOC_TYPES: Record<string, Record<string, string>> = {
    aadhaar: {
        hi: "आधार कार्ड",
        en: "Aadhaar Card",
        kn: "ಆಧಾರ್ ಕಾರ್ಡ್",
        ta: "ஆதார் அட்டை",
        te: "ఆధార్ కార్డు",
    },
    pan: {
        hi: "पैन कार्ड",
        en: "PAN Card",
        kn: "ಪ್ಯಾನ್ ಕಾರ್ಡ್",
        ta: "பான் அட்டை",
        te: "పాన్ కార్డు",
    },
    passport: {
        hi: "पासपोर्ट",
        en: "Passport",
        kn: "ಪಾಸ್‌ಪೋರ್ಟ್",
        ta: "கடவுச்சீட்டு",
        te: "పాస్‌పోర్ట్",
    },
    bank_statement: {
        hi: "बैंक स्टेटमेंट",
        en: "Bank Statement",
        kn: "ಬ್ಯಾಂಕ್ ಸ್ಟೇಟ್‌ಮೆಂಟ್",
        ta: "வங்கி அறிக்கை",
        te: "బ్యాంక్ స్టేట్‌మెంట్",
    },
    medical_report: {
        hi: "मेडिकल रिपोर्ट",
        en: "Medical Report",
        kn: "ವೈದ್ಯಕೀಯ ವರದಿ",
        ta: "மருத்துவ அறிக்கை",
        te: "వైద్య నివేదిక",
    },
};

serve(async (req) => {
    try {
        const supabase = createClient(
            Deno.env.get("SUPABASE_URL")!,
            Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
        );

        const {
            pii_inventory_id,
            tenant_id: requestedTenantId,
            customer_phone,
            guardian_phone,       // DPDP §17: phone of parent/guardian for minors
            language = "hi",
        } = await req.json();

        // Trusted caller: either an internal service-role call (e.g. after upload),
        // or an authenticated dashboard/CA user acting on their own tenant.
        const authHeader = req.headers.get('Authorization') || '';
        const isInternalCall = authHeader.replace('Bearer ', '') === SERVICE_ROLE_KEY;

        let tenant_id: string;
        if (isInternalCall) {
            if (!requestedTenantId) {
                return new Response(JSON.stringify({ error: "Missing tenant_id" }), {
                    status: 400,
                    headers: { "Content-Type": "application/json" },
                });
            }
            tenant_id = requestedTenantId;
        } else {
            const auth = await requireAuth(req);
            tenant_id = auth.tenant_id;
        }

        // Confirm the target inventory row actually belongs to this tenant before
        // doing anything -- closes the cross-tenant "rebind to arbitrary phone" gap.
        const { data: ownedInventory } = await supabase
            .from("pii_inventory")
            .select("id")
            .eq("id", pii_inventory_id)
            .eq("tenant_id", tenant_id)
            .maybeSingle();

        if (!ownedInventory) {
            return new Response(JSON.stringify({ error: "Inventory record not found for this tenant" }), {
                status: 404,
                headers: { "Content-Type": "application/json" },
            });
        }

        // Get tenant details
        const { data: tenant, error: tenantError } = await supabase
            .from("tenants")
            .select("business_name, industry")
            .eq("id", tenant_id)
            .single();

        if (tenantError || !tenant) {
            return new Response(JSON.stringify({ error: "Tenant not found" }), {
                status: 404,
                headers: { "Content-Type": "application/json" },
            });
        }

        // Get inventory details
        const { data: inventory, error: inventoryError } = await supabase
            .from("pii_inventory")
            .select("document_type, data_principal_phone")
            .eq("id", pii_inventory_id)
            .single();

        if (inventoryError || !inventory) {
            return new Response(JSON.stringify({ error: "Inventory not found" }), {
                status: 404,
                headers: { "Content-Type": "application/json" },
            });
        }

        // Determine phone to send to
        // If guardian_phone is provided (minor), send to guardian instead
        const isMinorConsent = !!guardian_phone;
        const phone = guardian_phone || customer_phone || inventory.data_principal_phone;

        if (!phone) {
            return new Response(
                JSON.stringify({ error: "No phone number available" }),
                {
                    status: 400,
                    headers: { "Content-Type": "application/json" },
                }
            );
        }

        // Get template
        const template = TEMPLATES[language] || TEMPLATES["en"];
        const docTypeName =
            DOC_TYPES[inventory.document_type]?.[language] || inventory.document_type;

        // Build message — guardian consent has a special notice
        let message = template.message
            .replace("{doc_type}", docTypeName)
            .replace("{business}", tenant.business_name);

        if (isMinorConsent) {
            const guardianNotice = language === 'hi'
                ? `\n\n⚠️ यह एक नाबालिग के डेटा के लिए सहमति है। DPDP अधिनियम 2023 की धारा 17 के तहत माता-पिता/अभिभावक की सहमति आवश्यक है।`
                : `\n\n⚠️ This consent is for a minor's data. Under DPDP Act 2023 §17, parental/guardian consent is mandatory.`;
            message += guardianNotice;
        }

        const fullMessage = `${template.greeting.replace("{name}", "")}\n\n${message}\n\nकृपया चुनें / Please reply:\n1️⃣ ${template.buttons[0]}\n2️⃣ ${template.buttons[1]}\n3️⃣ ${template.buttons[2]}`;

        // Send via Gupshup
        const formData = new URLSearchParams();
        formData.append("channel", "whatsapp");
        formData.append("source", WHATSAPP_BUSINESS_NUMBER);
        formData.append("destination", phone);
        formData.append(
            "message",
            JSON.stringify({ type: "text", text: fullMessage })
        );
        formData.append("src.name", "Kavach");

        const response = await fetch(GUPSHUP_API_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/x-www-form-urlencoded",
                apikey: GUPSHUP_API_KEY,
            },
            body: formData,
        });

        const responseData = await response.json();

        // Update inventory with consent requested
        await supabase
            .from("pii_inventory")
            .update({
                consent_status: "pending",
                consent_requested_at: new Date().toISOString(),
                data_principal_phone: phone,
            })
            .eq("id", pii_inventory_id);

        // Create consent log
        const phoneHash = await hashPhone(phone);
        await supabase.from("consent_logs").insert({
            tenant_id,
            pii_inventory_id,
            data_principal_phone_hash: phoneHash,
            action: "consent_requested",
            consent_method: "whatsapp",
            language_code: language,
            guardian_phone: isMinorConsent ? phone : null,
            is_guardian_consent: isMinorConsent,
        });

        return new Response(
            JSON.stringify({
                success: true,
                message_id: responseData.messageId,
            }),
            {
                headers: { "Content-Type": "application/json" },
            }
        );
    } catch (error) {
        console.error("Error:", error);
        return new Response(JSON.stringify({ error: String(error) }), {
            status: 500,
            headers: { "Content-Type": "application/json" },
        });
    }
});

async function hashPhone(phone: string): Promise<string> {
    const encoder = new TextEncoder();
    const data = encoder.encode(phone + HASH_SALT);
    const hashBuffer = await crypto.subtle.digest("SHA-256", data);
    return Array.from(new Uint8Array(hashBuffer))
        .map((b) => b.toString(16).padStart(2, "0"))
        .join("");
}
