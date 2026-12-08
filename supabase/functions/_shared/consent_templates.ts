// Consent-request WhatsApp message templates, shared between
// trigger-consent-bot (single-recipient) and consent-notification-worker
// (bulk). Factored out here rather than duplicated so the 5-language
// content can't drift between the two callers.

export const TEMPLATES: Record<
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

export const DOC_TYPES: Record<string, Record<string, string>> = {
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

export function buildConsentRequestMessage(opts: {
    language: string;
    documentType: string;
    businessName: string;
    isMinorConsent: boolean;
}): string {
    const template = TEMPLATES[opts.language] || TEMPLATES["en"];
    const docTypeName = DOC_TYPES[opts.documentType]?.[opts.language] || opts.documentType;

    let message = template.message
        .replace("{doc_type}", docTypeName)
        .replace("{business}", opts.businessName);

    if (opts.isMinorConsent) {
        const guardianNotice = opts.language === "hi"
            ? `\n\n⚠️ यह एक नाबालिग के डेटा के लिए सहमति है। DPDP अधिनियम 2023 की धारा 17 के तहत माता-पिता/अभिभावक की सहमति आवश्यक है।`
            : `\n\n⚠️ This consent is for a minor's data. Under DPDP Act 2023 §17, parental/guardian consent is mandatory.`;
        message += guardianNotice;
    }

    return `${template.greeting.replace("{name}", "")}\n\n${message}\n\nकृपया चुनें / Please reply:\n1️⃣ ${template.buttons[0]}\n2️⃣ ${template.buttons[1]}\n3️⃣ ${template.buttons[2]}`;
}
