import {
  createAnalyticsClient,
  trackFlagExposure,
  trackReferralEvent
} from "@feature-flag-removal-sandbox/analytics";
import { createFlagGate, isFeatureEnabled } from "@feature-flag-removal-sandbox/feature-flags";
import { byMostRecentDate, searchConfigDefaults } from "@feature-flag-removal-sandbox/shared";

interface SearchJob {
  jobId: string;
  createdAt: string;
  query: string;
  source: "search" | "referrals";
}

const analytics = createAnalyticsClient({
  appName: "worker",
  environment: "local"
});
const flagGate = createFlagGate({
  appName: "worker",
  environment: "local"
});

const pendingJobs: SearchJob[] = byMostRecentDate([
  {
    jobId: "job_194",
    createdAt: "2026-03-08T09:15:00.000Z",
    query: "durable travel mugs",
    source: "search"
  },
  {
    jobId: "job_195",
    createdAt: "2026-03-09T13:42:00.000Z",
    query: "wireless barcode scanners",
    source: "search"
  },
  {
    jobId: "job_192",
    createdAt: "2026-03-06T08:02:00.000Z",
    query: "referral rewards",
    source: "referrals"
  }
]);

function shouldUseSearchReranker(): boolean {
  const envAliasEnabled = process.env.SEARCH_RERANKER_V1 === "1";
  const canonicalFlagEnabled = flagGate.isEnabled("search_reranker_v1");

  return envAliasEnabled || canonicalFlagEnabled;
}

function processJob(job: SearchJob, options: { shadowMode: boolean; rerankerEnabled: boolean }) {
  if (job.source === "referrals") {
    trackReferralEvent(analytics, "referrals.legacy_link_shown", {
      workerJobId: job.jobId,
      shadowMode: options.shadowMode
    });
  }

  return {
    jobId: job.jobId,
    applied: !options.shadowMode,
    usedReranker: options.rerankerEnabled && job.source === "search"
  };
}

export function runWorkerCycle(): { mode: string; processedJobs: number; usedReranker: boolean } {
  const workerShadowMode = flagGate.isEnabled("worker_shadow_mode");
  const searchAliasEnabled = isFeatureEnabled("SEARCH_RERANKER_V1", {
    appName: "worker",
    environment: "local"
  });
  const rerankerEnabled = shouldUseSearchReranker();
  const processed = pendingJobs.map((job) =>
    processJob(job, {
      shadowMode: workerShadowMode,
      rerankerEnabled
    })
  );

  analytics.track({
    name: "worker_cycle_completed",
    properties: {
      workerShadowMode,
      searchAliasEnabled,
      processedJobs: pendingJobs.length,
      rerankerEnvVar: searchConfigDefaults.rerankerEnvVar
    }
  });
  trackFlagExposure(analytics, "worker_shadow_mode", { workerShadowMode });

  return {
    mode: workerShadowMode ? "shadow" : "apply",
    processedJobs: processed.length,
    usedReranker: processed.some((job) => job.usedReranker)
  };
}

if (process.env.NODE_ENV !== "test" && process.env.VITEST !== "true") {
  const result = runWorkerCycle();

  console.log(
    `[worker] mode=${result.mode} processedJobs=${result.processedJobs} searchAlias=${isFeatureEnabled("SEARCH_RERANKER_V1", {
      appName: "worker",
      environment: "local"
    })} usedReranker=${result.usedReranker}`
  );
}
