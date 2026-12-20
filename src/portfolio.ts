export type CashEntry = {
  id: string;
  note: string;
  amount: string;
};

export type PortfolioFields = {
  usdAmount: string;
  usdRate: string;
  goldGrams: string;
  goldPricePerGram: string;
  stocksValue: string;
  cashEntries: CashEntry[];
  bankCertificates: string;
};

export type PortfolioSnapshot = {
  values: PortfolioFields;
  updatedAt: string | null;
};

function sanitizeField(value: unknown) {
  return typeof value === "string" ? value : "";
}

export function createCashEntry(): CashEntry {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return { id: crypto.randomUUID(), note: "", amount: "" };
  }

  return {
    id: `cash-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
    note: "",
    amount: "",
  };
}

function sanitizeCashEntry(value: unknown): CashEntry | null {
  if (!value || typeof value !== "object") {
    return null;
  }

  const entry = value as Partial<CashEntry>;

  return {
    id: sanitizeField(entry.id) || createCashEntry().id,
    note: sanitizeField(entry.note),
    amount: sanitizeField(entry.amount),
  };
}

function hasCashEntryContent(entry: CashEntry) {
  return entry.note.trim() !== "" || entry.amount.trim() !== "";
}

export function sanitizeCashEntries(value: unknown, keepEmpty: boolean) {
  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .map((entry) => sanitizeCashEntry(entry))
    .filter((entry): entry is CashEntry => entry !== null)
    .filter((entry) => keepEmpty || hasCashEntryContent(entry));
}

export function sanitizePortfolio(
  values?: (Omit<Partial<PortfolioFields>, "cashEntries"> & { cashEntries?: unknown; cash?: unknown }) | null,
  keepEmptyCashEntries = true,
): PortfolioFields {
  const legacyCash = sanitizeField(values?.cash);
  const cashEntries = Array.isArray(values?.cashEntries)
    ? sanitizeCashEntries(values.cashEntries, keepEmptyCashEntries)
    : legacyCash.trim()
      ? [{ ...createCashEntry(), amount: legacyCash }]
      : [];

  return {
    usdAmount: sanitizeField(values?.usdAmount),
    usdRate: sanitizeField(values?.usdRate),
    goldGrams: sanitizeField(values?.goldGrams),
    goldPricePerGram: sanitizeField(values?.goldPricePerGram),
    stocksValue: sanitizeField(values?.stocksValue),
    cashEntries,
    bankCertificates: sanitizeField(values?.bankCertificates),
  };
}
