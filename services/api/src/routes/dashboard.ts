import { Router, type Router as ExpressRouter } from "express";

import {
  createAnalyticsClient,
  trackCheckoutViewed,
  trackFlagExposure
} from "@feature-flag-removal-sandbox/analytics";
import { createFlagGate, getAllFlags, isFeatureEnabled } from "@feature-flag-removal-sandbox/feature-flags";
import { formatCurrency, searchConfigDefaults } from "@feature-flag-removal-sandbox/shared";

import { checkoutDraft, invoices } from "../lib/mock-data.js";

export const dashboardRouter: ExpressRouter = Router();

const analytics = createAnalyticsClient({
  appName: "api",
  environment: "local"
});
const flagGate = createFlagGate({
  appName: "api",
  environment: "local"
});

export function getSearchConfig() {
  const rerankerFromEnv = process.env.SEARCH_RERANKER_V1 === "1";
  const rerankerEnabled = flagGate.isEnabled("search_reranker_v1");

  return {
    providerName: searchConfigDefaults.providerName,
    timeoutMs: searchConfigDefaults.timeoutMs,
    rerankerEnabled: rerankerEnabled || rerankerFromEnv,
    rerankerSource: rerankerFromEnv ? "env" : rerankerEnabled ? "flag" : "baseline"
  };
}

export function sendTransactionalEmail() {
  const emailSendingDisabled = isFeatureEnabled("ops_disable_email_sends", {
    appName: "api",
    environment: "local"
  });

  return {
    attempted: !emailSendingDisabled,
    status: emailSendingDisabled ? "suppressed" : "queued"
  };
}

export function buildCheckoutResponse() {
  const newCheckout = flagGate.isEnabled("new_checkout");
  const legacyAlias = isFeatureEnabled("new-checkout", {
    appName: "api",
    environment: "local"
  });

  trackCheckoutViewed(analytics, {
    newCheckout,
    aliasChecked: legacyAlias,
    cartValue: checkoutDraft.cartTotalInCents
  });

  return {
    accountId: checkoutDraft.accountId,
    flow: newCheckout ? "react-summary" : "legacy-review",
    promoSidebar: newCheckout && checkoutDraft.hasPromoCode,
    aliasStillProbed: legacyAlias,
    ctaLabel: newCheckout ? "Review order" : "Continue to review"
  };
}

dashboardRouter.get("/dashboard", (_request, response) => {
  const useReplicaReads = flagGate.isEnabled("api_read_replica_rollout");
  const invoicePdfRedesign = isFeatureEnabled("invoice_pdf_redesign", {
    appName: "api",
    environment: "local"
  });
  const searchConfig = getSearchConfig();

  analytics.track({
    name: "api_dashboard_requested",
    properties: {
      useReplicaReads,
      invoicePdfRedesign,
      searchProvider: searchConfig.providerName
    }
  });
  trackFlagExposure(analytics, "api_read_replica_rollout", { useReplicaReads });

  response.json({
    summary: {
      totalInvoices: invoices.length,
      useReplicaReads,
      invoicePdfRedesign,
      searchConfig
    },
    invoices: invoices.map((invoice) => ({
      ...invoice,
      formattedAmount: formatCurrency(invoice.amountInCents)
    })),
    safeToRemoveFlags: getAllFlags().filter((flag) => flag.status === "safe_to_remove")
  });
});

dashboardRouter.post("/checkout", (_request, response) => {
  response.json(buildCheckoutResponse());
});

dashboardRouter.post("/emails/send-receipt", (_request, response) => {
  const result = sendTransactionalEmail();

  response.json(result);
});

dashboardRouter.get("/search/config", (_request, response) => {
  const config = getSearchConfig();

  response.json({
    ...config,
    legacyAliasChecked: isFeatureEnabled("SEARCH_RERANKER_V1", {
      appName: "api",
      environment: "local"
    })
  });
});
