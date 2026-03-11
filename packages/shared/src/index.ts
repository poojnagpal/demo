export type FlagStatus = "safe_to_remove" | "active" | "alias_variant";

export interface FlagMetadata {
  key: string;
  owner: string;
  description: string;
  status: FlagStatus;
  createdAt: string;
  expiresAt: string | null;
  tags: string[];
  notes?: string;
}

export interface RuntimeEnvironment {
  appName: string;
  environment: "local" | "staging" | "production";
  actor?: string;
}

export interface ReleaseSummary {
  releaseId: string;
  highlight: string;
  impactedFlags: string[];
}

export interface SearchConfig {
  rerankerEnvVar: string;
  timeoutMs: number;
  providerName: string;
}

export const mockReleaseSummaries: ReleaseSummary[] = [
  {
    releaseId: "rel-2026-02-18",
    highlight: "Admin bulk action migration cleanup",
    impactedFlags: ["admin_bulk_actions_v2", "ops_disable_email_sends"]
  },
  {
    releaseId: "rel-2026-02-27",
    highlight: "Checkout instrumentation patch",
    impactedFlags: ["new_checkout", "new-checkout"]
  },
  {
    releaseId: "rel-2026-03-06",
    highlight: "Search ranking tuning trial",
    impactedFlags: ["search_reranker_v1", "SEARCH_RERANKER_V1"]
  }
];

export const checkoutCopy = {
  legacyCta: "Continue to review",
  refreshedCta: "Review order"
} as const;

export const searchConfigDefaults: SearchConfig = {
  rerankerEnvVar: "SEARCH_RERANKER_V1",
  timeoutMs: 250,
  providerName: "catalog-search"
};

export const staleCleanupNotes = [
  "TODO(flag-cleanup): remove new_checkout branches after web parity audit",
  "TODO(flag-cleanup): referrals alias naming still appears in admin tools and docs",
  "TODO(flag-cleanup): invoice_pdf_redesign copy gate is fully launched but still guarded"
] as const;

export function formatCurrency(amountInCents: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD"
  }).format(amountInCents / 100);
}

export function formatPercent(value: number): string {
  return `${Math.round(value * 100)}%`;
}

export function byMostRecentDate<T extends { createdAt: string }>(items: T[]): T[] {
  return [...items].sort((left, right) => {
    return new Date(right.createdAt).getTime() - new Date(left.createdAt).getTime();
  });
}
