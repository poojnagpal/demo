import {
  createAnalyticsClient,
  trackCheckoutViewed,
  trackFlagExposure,
  trackReferralEvent
} from "@feature-flag-removal-sandbox/analytics";
import { createFlagGate, isFeatureEnabled } from "@feature-flag-removal-sandbox/feature-flags";
import {
  checkoutCopy,
  formatCurrency,
  mockReleaseSummaries,
  searchConfigDefaults,
  staleCleanupNotes
} from "@feature-flag-removal-sandbox/shared";

const analytics = createAnalyticsClient({
  appName: "web",
  environment: "local"
});

const cartValue = 18240;
const pendingInvoices = 4;
const flagGate = createFlagGate({
  appName: "web",
  environment: "local"
});

function SearchStatus() {
  const rerankerFromEnv = process.env.SEARCH_RERANKER_V1 === "1";
  const rerankerEnabled = isFeatureEnabled("search_reranker_v1", {
    appName: "web",
    environment: "local"
  });

  trackFlagExposure(analytics, searchConfigDefaults.rerankerEnvVar, {
    rerankerFromEnv,
    rerankerEnabled
  });

  return (
    <section className="panel">
      <p className="muted">Search tuning</p>
      <div className="metric">{rerankerEnabled || rerankerFromEnv ? "Reranker warm" : "Baseline only"}</div>
      <p className="muted">
        Search still checks both `search_reranker_v1` and `process.env.SEARCH_RERANKER_V1`.
      </p>
    </section>
  );
}

export function OperationsOverview() {
  const hasNewCheckout = flagGate.isEnabled("new_checkout");
  const stillCheckingLegacyAlias = flagGate.getSnapshot("new-checkout").enabled;
  const onboardingExperiment = flagGate.isEnabled("new_user_onboarding_experiment");
  const showLegacyReferrals = isFeatureEnabled("legacy_referrals_flow", {
    appName: "web",
    environment: "local"
  });
  const referralsRevampAlias = isFeatureEnabled("referrals.revamp", {
    appName: "web",
    environment: "local"
  });
  const invoicePdfRedesign = isFeatureEnabled("invoice_pdf_redesign", {
    appName: "web",
    environment: "local"
  });

  trackCheckoutViewed(analytics, {
    newCheckout: hasNewCheckout,
    aliasChecked: stillCheckingLegacyAlias,
    cartValue
  });
  trackReferralEvent(
    analytics,
    showLegacyReferrals ? "referrals.legacy_link_shown" : "referrals.revamp_banner_seen",
    {
      aliasFlag: referralsRevampAlias
    }
  );

  return (
    <div className="panel-grid">
      <section className="panel">
        <p className="muted">Checkout health</p>
        <div className="metric">{formatCurrency(cartValue)}</div>
        <p className="muted">
          The modern checkout path is {hasNewCheckout ? "enabled" : "disabled"}, but the old copy branch
          never got deleted.
        </p>
        <p className="muted">
          CTA copy: {hasNewCheckout ? checkoutCopy.refreshedCta : checkoutCopy.legacyCta}
        </p>
        {stillCheckingLegacyAlias ? (
          <p className="muted">Older components still probe the `new-checkout` alias.</p>
        ) : null}
        {/* TODO(flag-cleanup): remove legacy upsell slot once finance signs off on the checkout diff */}
      </section>

      <section className="panel">
        <p className="muted">Onboarding</p>
        <div className="metric">{onboardingExperiment ? "4-step experiment" : "2-step baseline"}</div>
        <p className="muted">
          New signup messaging still branches even though the experiment ended months ago.
        </p>
        <p className="muted">
          Checklist module {onboardingExperiment ? "shows personalized tasks" : "uses static defaults"}.
        </p>
      </section>

      <section className="panel">
        <p className="muted">Referral routing</p>
        <div className="metric">{showLegacyReferrals ? "Legacy still visible" : "Revamp only"}</div>
        <p className="muted">
          Account settings keeps a fallback entry point while referral screens are being cleaned up.
        </p>
        <p className="muted">
          Alias probe `referrals.revamp`: {referralsRevampAlias ? "still evaluated" : "not evaluated"}.
        </p>
      </section>

      <SearchStatus />

      <section className="panel">
        <p className="muted">Invoice UI</p>
        <div className="metric">{pendingInvoices} invoices need export review</div>
        <p className="muted">
          Export drawer uses {invoicePdfRedesign ? "new metadata block copy" : "legacy PDF messaging"}.
        </p>
      </section>

      <section className="panel">
        <p className="muted">Recent releases</p>
        <ul>
          {mockReleaseSummaries.map((release) => (
            <li key={release.releaseId}>
              {release.highlight} ({release.impactedFlags.join(", ")})
            </li>
          ))}
        </ul>
      </section>

      <section className="panel">
        <p className="muted">Cleanup backlog</p>
        <ul>
          {staleCleanupNotes.map((note) => (
            <li key={note}>{note}</li>
          ))}
        </ul>
      </section>
    </div>
  );
}
