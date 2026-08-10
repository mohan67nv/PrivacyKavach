import { CAPABILITY_CATALOG, type CapabilityId } from "../governance/capabilities.ts";
import type { CapabilityDecision } from "./resolver.ts";

export interface CapabilityManifestEntry {
  id: CapabilityId;
  name: string;
  maturity: string;
  enabled: boolean;
  deniedBy: readonly string[];
}

export function buildCapabilityManifest(decisions: ReadonlyMap<CapabilityId, CapabilityDecision>): readonly CapabilityManifestEntry[] {
  return CAPABILITY_CATALOG.map((capability) => {
    const decision = decisions.get(capability.id);
    return {
      id: capability.id,
      name: capability.name,
      maturity: capability.maturity,
      enabled: decision?.allowed === true,
      deniedBy: decision?.deniedBy ?? ["unresolved"],
    };
  });
}
