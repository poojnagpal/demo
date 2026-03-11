export interface InvoiceRecord {
  id: string;
  accountName: string;
  amountInCents: number;
  status: "queued" | "paid" | "overdue";
  searchTerms: string[];
}

export const invoices: InvoiceRecord[] = [
  {
    id: "inv_10021",
    accountName: "Northwind Health",
    amountInCents: 125000,
    status: "queued",
    searchTerms: ["health plan invoice", "northwind invoice pdf"]
  },
  {
    id: "inv_10022",
    accountName: "Acme Freight",
    amountInCents: 88200,
    status: "paid",
    searchTerms: ["freight invoice", "acme pdf"]
  },
  {
    id: "inv_10023",
    accountName: "Pine Labs Retail",
    amountInCents: 229400,
    status: "overdue",
    searchTerms: ["retail invoice", "pine labs overdue"]
  }
];

export interface CheckoutDraft {
  accountId: string;
  cartTotalInCents: number;
  hasPromoCode: boolean;
}

export const checkoutDraft: CheckoutDraft = {
  accountId: "acct_991",
  cartTotalInCents: 18240,
  hasPromoCode: true
};
