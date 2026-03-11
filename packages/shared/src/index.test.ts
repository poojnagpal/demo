import { describe, expect, it } from "vitest";

import { byMostRecentDate, formatCurrency, staleCleanupNotes } from "./index";

describe("shared utilities", () => {
  it("formats currency for UI surfaces", () => {
    expect(formatCurrency(1299)).toBe("$12.99");
  });

  it("sorts records with most recent first", () => {
    const result = byMostRecentDate([
      { createdAt: "2026-03-01T10:00:00.000Z" },
      { createdAt: "2026-03-03T10:00:00.000Z" }
    ]);

    expect(result[0]?.createdAt).toBe("2026-03-03T10:00:00.000Z");
  });

  it("ships stale cleanup notes for docs and UI copy", () => {
    expect(staleCleanupNotes.some((note) => note.includes("invoice_pdf_redesign"))).toBe(true);
  });
});
