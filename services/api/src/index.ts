import express, { type Express } from "express";

import { getFlagMetadata, isFeatureEnabled } from "@feature-flag-removal-sandbox/feature-flags";
import { staleCleanupNotes } from "@feature-flag-removal-sandbox/shared";

import { dashboardRouter } from "./routes/dashboard.js";

export function createApp(): Express {
  const app = express();

  app.use(express.json());
  app.use("/api", dashboardRouter);

  app.get("/health", (_request, response) => {
    response.json({
      ok: true,
      flags: {
        newCheckout: isFeatureEnabled("new_checkout", {
          appName: "api",
          environment: "local"
        }),
        legacyCheckoutAlias: isFeatureEnabled("new-checkout", {
          appName: "api",
          environment: "local"
        }),
        replicaRollout: isFeatureEnabled("api_read_replica_rollout", {
          appName: "api",
          environment: "local"
        }),
        searchAlias: getFlagMetadata("SEARCH_RERANKER_V1")?.status ?? "missing",
        staleCleanupNotes
      }
    });
  });

  return app;
}

const port = Number(process.env.PORT ?? 4000);

if (process.env.NODE_ENV !== "test" && process.env.VITEST !== "true") {
  createApp().listen(port, () => {
    console.log(`api listening on http://localhost:${port}`);
  });
}
