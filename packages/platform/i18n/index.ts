// =============================================================================
// Platform · Localization (ADR-0033, PFA §C3)
//
// The ENGINE is P2, but the DISCIPLINE is P1: externalise every user-facing
// string from line one. Retrofitting i18n is ruinous; doing it from the start
// costs a key instead of a literal.
//
// i18n is NOT a UI layer. Notifications (B5), reports (C2) and AI responses (B6)
// all resolve through the same catalog — otherwise the app is in Hindi and the
// PDF it generates is in English.
// =============================================================================

export interface Locale {
  code: string;
  name: string;
  nativeName: string;
  direction: "ltr" | "rtl";
  fallback?: string;
  enabled: boolean;
}

/** Mirrors the platform.locales seed. */
export const LOCALES: readonly Locale[] = [
  { code: "en", name: "English", nativeName: "English", direction: "ltr", enabled: true },
  { code: "hi", name: "Hindi", nativeName: "हिन्दी", direction: "ltr", fallback: "en", enabled: true },
  { code: "ta", name: "Tamil", nativeName: "தமிழ்", direction: "ltr", fallback: "en", enabled: true },
  { code: "te", name: "Telugu", nativeName: "తెలుగు", direction: "ltr", fallback: "en", enabled: true },
  { code: "kn", name: "Kannada", nativeName: "ಕನ್ನಡ", direction: "ltr", fallback: "en", enabled: true },
  { code: "mr", name: "Marathi", nativeName: "मराठी", direction: "ltr", fallback: "en", enabled: true },
  { code: "bn", name: "Bengali", nativeName: "বাংলা", direction: "ltr", fallback: "en", enabled: true },
  // Disabled, but present: RTL exists in the model from day one so the layout
  // tokens are RTL-ready rather than RTL-retrofitted.
  { code: "ar", name: "Arabic", nativeName: "العربية", direction: "rtl", fallback: "en", enabled: false },
];

/**
 * The §A4 preference cascade for `locale`, most-specific-wins:
 *     user → workspace → organization → platform
 * ...except that a LOCKED layer above the user beats the user. That is the point
 * of a lock: an organization that must operate in one language can enforce it.
 */
export const LOCALE_CASCADE = ["user", "workspace", "organization", "platform"] as const;

/** Keys are namespaced and lower_snake: `report.privacy_summary.title`. */
export const STRING_KEY_PATTERN = /^[a-z0-9_]+(\.[a-z0-9_]+)+$/;

export function isValidStringKey(key: string): boolean {
  return STRING_KEY_PATTERN.test(key);
}

/**
 * Resolve the fallback chain for a locale, e.g. "hi" → ["hi", "en"].
 * A missing translation degrades down this chain; it never blanks out and never
 * throws. A broken translation must not break the product — but it must be
 * visible, so an untranslated key renders AS the key.
 */
export function fallbackChain(code: string): string[] {
  const chain: string[] = [];
  let cur: string | undefined = code;
  while (cur && !chain.includes(cur) && chain.length < 8) {
    chain.push(cur);
    cur = LOCALES.find((l) => l.code === cur)?.fallback;
  }
  return chain;
}

export function interpolate(template: string, vars: Record<string, string | number> = {}): string {
  return Object.entries(vars).reduce(
    (out, [k, v]) => out.replaceAll(`{{${k}}}`, String(v)),
    template,
  );
}

export const I18N_RPC = { translate: "platform.t", resolveLocale: "platform.resolve_locale" } as const;
