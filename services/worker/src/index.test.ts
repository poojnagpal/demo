import { describe, expect, it } from "vitest";

import { runWorkerCycle } from "./index.js";

describe("worker cycle", () => {
  it("returns the current mode and processed job count", () => {
    expect(runWorkerCycle()).toEqual({
      mode: "shadow",
      processedJobs: 3,
      usedReranker: true
    });
  });
});
