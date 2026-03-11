import { isFeatureEnabled } from "@feature-flag-removal-sandbox/feature-flags";

const emailSendsDisabled = isFeatureEnabled("ops_disable_email_sends", {
  appName: "admin",
  environment: "local"
});

const referralsRevampFlag = isFeatureEnabled("referrals.revamp", {
  appName: "admin",
  environment: "local"
});

export function QueueCard() {
  const bulkActionsEnabled = isFeatureEnabled("admin_bulk_actions_v2", {
    appName: "admin",
    environment: "local"
  });

  return (
    <section className="card">
      <p className="eyebrow">Queue safeguards</p>
      <h2>Operational controls</h2>
      <ul>
        <li>Email sends disabled: {emailSendsDisabled ? "Yes" : "No"}</li>
        <li>Referrals revamp alias checked: {referralsRevampFlag ? "Yes" : "No"}</li>
        <li>Bulk review footer: {bulkActionsEnabled ? "Visible" : "Per-row only"}</li>
      </ul>
      <p className="body-copy">
        Email send suppression is dangerous and still active; the referrals alias check is probably stale.
      </p>
    </section>
  );
}
