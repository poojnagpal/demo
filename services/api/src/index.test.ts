import { describe, expect, it } from "vitest";

import { createApp } from "./index.js";
import { buildCheckoutResponse, getSearchConfig, sendTransactionalEmail } from "./routes/dashboard.js";

describe("api app", () => {
  it("creates an express app with a health handler", () => {
    const app = createApp();

    expect(typeof app.get).toBe("function");
  });

  it("builds realistic checkout and search responses", () => {
    const checkoutPayload = buildCheckoutResponse();
    const searchPayload = getSearchConfig();
    const emailPayload = sendTransactionalEmail();

    expect(checkoutPayload.flow).toBe("react-summary");
    expect(checkoutPayload.aliasStillProbed).toBe(true);
    expect(searchPayload.rerankerEnabled).toBe(true);
    expect(emailPayload.status).toBe("queued");
  });
});
