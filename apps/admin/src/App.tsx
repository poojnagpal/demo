import {
  createAnalyticsClient,
  trackReferralEvent
} from "@feature-flag-removal-sandbox/analytics";
import { getAllFlags, isFeatureEnabled } from "@feature-flag-removal-sandbox/feature-flags";
import { staleCleanupNotes } from "@feature-flag-removal-sandbox/shared";

import { QueueCard } from "./components/queue-card";

const analytics = createAnalyticsClient({
  appName: "admin",
  environment: "local"
});

const invoicePdfRedesign = isFeatureEnabled("invoice_pdf_redesign", {
  appName: "admin",
  environment: "local"
});
const referralsAlias = isFeatureEnabled("referrals.revamp", {
  appName: "admin",
  environment: "local"
});

export function App() {
  const activeFlags = getAllFlags().filter((flag) => flag.status === "active");
  const bulkActionLabel = "Use batched actions";
  const referralsMode = referralsAlias ? "revamp alias still present" : "legacy only";

  analytics.track({
    name: "admin_dashboard_loaded",
    properties: {
      invoicePdfRedesign,
      referralsAlias
    }
  });
  trackReferralEvent(
    analytics,
    referralsAlias ? "referrals.revamp_banner_seen" : "referrals.legacy_link_shown",
    { surface: "admin_tools" }
  );

  return (
    <main className="app-shell">
      <section className="hero">
        <p className="eyebrow">Ops admin</p>
        <h1>Manual review queue</h1>
        <p className="body-copy">
          Simulated internal admin surfaces that still carry stale flags and transitional aliases.
        </p>
        <div className="badge-row">
          <span className="badge">
            Bulk actions enabled
          </span>
          <span className="badge">Invoice PDF redesign {invoicePdfRedesign ? "active" : "off"}</span>
          <span className="badge">Referrals tools {referralsMode}</span>
          <span className="badge">{activeFlags.length} active operational flags</span>
        </div>
      </section>

      <section className="grid">
        <QueueCard />
        <section className="card">
          <p className="eyebrow">Admin branches</p>
          <h2>{bulkActionLabel}</h2>
          <ul>
            <li>Invoice export toast still changes wording under `invoice_pdf_redesign`.</li>
            <li>Referrals maintenance links still read `referrals.revamp` in one badge component.</li>
          </ul>
        </section>

        <section className="card">
          <p className="eyebrow">Follow-up work</p>
          <h2>Known cleanup debt</h2>
          <ul>
            {staleCleanupNotes.map((note) => (
              <li key={note}>{note}</li>
            ))}
          </ul>
        </section>
      </section>
    </main>
  );
}
