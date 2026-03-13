import { describe, expect, it } from "vitest";

import { createAnalyticsClient, trackCheckoutViewed, trackFlagExposure, trackReferralEvent } from "./index";

describe("analytics client", () => {
  it("buffers local events", () => {
    const client = createAnalyticsClient({
      appName: "admin",
      environment: "local"
    });

    client.track({ name: "queue_loaded" });

    expect(client.flush()).toEqual([
      {
        name: "queue_loaded",
        properties: {
          appName: "admin",
          environment: "local"
        }
      }
    ]);
  });

  it("records wrapper-based flag and surface events", () => {
    const client = createAnalyticsClient({
      appName: "web",
      environment: "local"
    });

    trackFlagExposure(client, "admin_bulk_actions_v2", { surface: "admin" });
    trackCheckoutViewed(client, {
      newCheckout: true,
      aliasChecked: true,
      cartValue: 18240
    });
    trackReferralEvent(client, "referrals.revamp_banner_seen", {
      source: "account_settings"
    });

    const events = client.flush();

    expect(events.map((event) => event.name)).toEqual([
      "feature_flag_exposed",
      "checkout_v2_loaded",
      "referrals.revamp_banner_seen"
    ]);
  });
});
