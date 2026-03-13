import { describe, expect, it } from "vitest";

import { createFlagGate, getAllFlags, getFlagMetadata, isFeatureEnabled, normalizeFlagKey } from "./index";

describe("feature flag helpers", () => {
  it("returns all seeded flags", () => {
    expect(getAllFlags()).toHaveLength(10);
  });

  it("finds metadata by key", () => {
    expect(getFlagMetadata("admin_bulk_actions_v2")?.owner).toBe("ops-admin");
  });

  it("normalizes alias keys for stale callers", () => {
    expect(normalizeFlagKey("referrals.revamp")).toBe("legacy_referrals_flow");
  });

  it("treats staging email kill switch as enabled", () => {
    expect(
      isFeatureEnabled("ops_disable_email_sends", {
        appName: "api",
        environment: "staging"
      })
    ).toBe(true);
  });

  it("supports provider-style gate wrappers", () => {
    const gate = createFlagGate({
      appName: "web",
      environment: "local"
    });

    expect(gate.isEnabled("admin_bulk_actions_v2")).toBe(true);
    expect(gate.getSnapshot("referrals.revamp").normalizedKey).toBe("legacy_referrals_flow");
  });
});
