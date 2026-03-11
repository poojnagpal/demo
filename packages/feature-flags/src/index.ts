import type { FlagMetadata, RuntimeEnvironment } from "@feature-flag-removal-sandbox/shared";

import flags from "../registry/flags.json";

const registry = flags as FlagMetadata[];
const aliasMap: Record<string, string> = {
  "new-checkout": "new_checkout",
  SEARCH_RERANKER_V1: "search_reranker_v1",
  "referrals.revamp": "legacy_referrals_flow"
};

const defaultEnabledFlags = new Set<string>([
  "new_checkout",
  "new-checkout",
  "admin_bulk_actions_v2",
  "invoice_pdf_redesign",
  "search_reranker_v1",
  "legacy_referrals_flow",
  "new_user_onboarding_experiment",
  "worker_shadow_mode"
]);

export function getAllFlags(): FlagMetadata[] {
  return registry.map((flag) => ({ ...flag }));
}

export function getFlagMetadata(flagKey: string): FlagMetadata | undefined {
  return registry.find((flag) => flag.key === flagKey);
}

export function normalizeFlagKey(flagKey: string): string {
  return aliasMap[flagKey] ?? flagKey;
}

export function isFeatureEnabled(flagKey: string, environment?: RuntimeEnvironment): boolean {
  const normalizedFlagKey = normalizeFlagKey(flagKey);

  if (normalizedFlagKey === "ops_disable_email_sends") {
    return environment?.environment === "staging";
  }

  if (normalizedFlagKey === "api_read_replica_rollout") {
    return environment?.environment === "production";
  }

  return defaultEnabledFlags.has(flagKey) || defaultEnabledFlags.has(normalizedFlagKey);
}

export function evaluateFlag(flagKey: string, environment: RuntimeEnvironment): {
  requestedKey: string;
  normalizedKey: string;
  enabled: boolean;
} {
  return {
    requestedKey: flagKey,
    normalizedKey: normalizeFlagKey(flagKey),
    enabled: isFeatureEnabled(flagKey, environment)
  };
}

export function createFlagGate(environment: RuntimeEnvironment) {
  return {
    isEnabled(flagKey: string) {
      return isFeatureEnabled(flagKey, environment);
    },
    getSnapshot(flagKey: string) {
      return evaluateFlag(flagKey, environment);
    }
  };
}

export function getFlagOwners(): Record<string, string[]> {
  return registry.reduce<Record<string, string[]>>((accumulator, flag) => {
    if (!accumulator[flag.owner]) {
      accumulator[flag.owner] = [];
    }

    accumulator[flag.owner].push(flag.key);
    return accumulator;
  }, {});
}
