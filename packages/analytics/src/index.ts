import type { RuntimeEnvironment } from "@feature-flag-removal-sandbox/shared";

export interface AnalyticsEvent {
  name: string;
  properties?: Record<string, string | number | boolean>;
}

export interface AnalyticsClient {
  track: (event: AnalyticsEvent) => void;
  flush: () => AnalyticsEvent[];
}

export function createAnalyticsClient(context: RuntimeEnvironment): AnalyticsClient {
  const buffer: AnalyticsEvent[] = [];

  return {
    track(event) {
      buffer.push({
        ...event,
        properties: {
          appName: context.appName,
          environment: context.environment,
          ...event.properties
        }
      });
    },
    flush() {
      return [...buffer];
    }
  };
}

export function trackFlagExposure(
  client: AnalyticsClient,
  flagKey: string,
  properties: AnalyticsEvent["properties"] = {}
): void {
  client.track({
    name: "feature_flag_exposed",
    properties: {
      flagKey,
      ...properties
    }
  });
}

export function trackCheckoutViewed(
  client: AnalyticsClient,
  options: {
    newCheckout: boolean;
    aliasChecked: boolean;
    cartValue: number;
  }
): void {
  client.track({
    name: options.newCheckout ? "checkout_v2_loaded" : "checkout.loaded",
    properties: {
      cartValue: options.cartValue,
      newCheckout: options.newCheckout,
      aliasChecked: options.aliasChecked
    }
  });
}

export function trackReferralEvent(
  client: AnalyticsClient,
  eventName: "referrals.legacy_link_shown" | "referrals.revamp_banner_seen",
  properties: AnalyticsEvent["properties"] = {}
): void {
  client.track({
    name: eventName,
    properties
  });
}
