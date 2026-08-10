export const PREFERENCE_LAYERS = ["platform", "template", "organization", "workspace", "role", "user"] as const;
export type PreferenceLayer = (typeof PREFERENCE_LAYERS)[number];
export type PreferenceValue = string | number | boolean | null;

export interface PreferenceEntry {
  layer: PreferenceLayer;
  value: PreferenceValue;
  locked?: boolean;
}

export interface PreferenceResolution {
  value: PreferenceValue;
  source: PreferenceLayer | "accessibility";
  locked: boolean;
}

/** Resolves broad-to-specific; a lock prevents all narrower layers overriding it. */
export function resolvePreference(entries: readonly PreferenceEntry[], accessibilityValue?: PreferenceValue): PreferenceResolution {
  let result: PreferenceResolution = { value: null, source: "platform", locked: false };
  for (const layer of PREFERENCE_LAYERS) {
    const entry = entries.find((candidate) => candidate.layer === layer);
    if (!entry || result.locked) continue;
    result = { value: entry.value, source: layer, locked: entry.locked === true };
  }
  // Accessibility is safety policy, not cosmetic preference; it always wins.
  if (accessibilityValue !== undefined) return { value: accessibilityValue, source: "accessibility", locked: true };
  return result;
}
