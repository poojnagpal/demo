import { getAllFlags, isFeatureEnabled } from "@feature-flag-removal-sandbox/feature-flags";

import { OperationsOverview } from "../components/operations-overview";

export default function HomePage() {
  const removableFlags = getAllFlags().filter((flag) => flag.status === "safe_to_remove");
  const onboardingExperiment = isFeatureEnabled("new_user_onboarding_experiment", {
    appName: "web",
    environment: "local"
  });
  const invoicePdfRedesign = isFeatureEnabled("invoice_pdf_redesign", {
    appName: "web",
    environment: "local"
  });

  return (
    <main className="page-shell">
      <div className="page-grid">
        <section className="hero-card">
          <p className="muted">Internal growth operations workspace</p>
          <h1>Feature flag removal sandbox</h1>
          <p className="muted">
            A deliberately messy Next.js surface with active flags, stale gates, and a few leftover aliases.
          </p>
          <div className="hero-meta">
            <span className="hero-pill">{removableFlags.length} removable flags in registry</span>
            <span className="hero-pill">
              Onboarding experiment {onboardingExperiment ? "still rendering" : "retired"}
            </span>
            <span className="hero-pill">
              Invoice UI {invoicePdfRedesign ? "still checks redesign flag" : "legacy copy"}
            </span>
            <span className="hero-pill">No auth, no database, all mock state</span>
          </div>
        </section>

        <OperationsOverview />
      </div>
    </main>
  );
}
