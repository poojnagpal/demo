import { describe, expect, it } from "vitest";

import { createFlagGate, getAllFlags, getFlagMetadata, isFeatureEnabled, normalizeFlagKey } from "./index";

describe("feature flag helpers", () => {
  it("returns all seeded flags", () => {
    expect(getAllFlags()).toHaveLength(10);
  });

  it("finds metadata by key", () => {
    expect(getFlagMetadata("new_checkout")?.owner).toBe("growth-platform");
  });

  it("normalizes alias keys for stale callers", () => {
    expect(normalizeFlagKey("new-checkout")).toBe("new_checkout");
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

    expect(gate.isEnabled("new_checkout")).toBe(true);
    expect(gate.getSnapshot("new-checkout").normalizedKey).toBe("new_checkout");
  });
});
