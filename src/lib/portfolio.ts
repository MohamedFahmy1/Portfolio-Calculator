import type { PortfolioFields } from "../portfolio";
import { sanitizeCashEntries, sanitizePortfolio } from "../portfolio";
import { formatDecimal, parseAmount, roundAmount } from "./format";

export type HoldingTone = "dollar" | "gold" | "stocks" | "cash" | "certificate";

export type HoldingSummary = {
  key: HoldingTone;
  label: string;
  note: string;
  value: number;
};

export function calculatePortfolio(values: PortfolioFields) {
  const usdAmount = parseAmount(values.usdAmount);
  const usdRate = parseAmount(values.usdRate);
  const goldGrams = parseAmount(values.goldGrams);
  const goldPricePerGram = parseAmount(values.goldPricePerGram);
  const stocksValue = parseAmount(values.stocksValue);
  const cashEntries = sanitizeCashEntries(values.cashEntries, false);
  const cash = roundAmount(cashEntries.reduce((total, entry) => total + parseAmount(entry.amount), 0));
  const bankCertificates = parseAmount(values.bankCertificates);

  const dollarTotal = roundAmount(usdAmount * usdRate);
  const goldTotal = roundAmount(goldGrams * goldPricePerGram);
  const total = roundAmount(dollarTotal + goldTotal + stocksValue + cash + bankCertificates);

  const holdings: HoldingSummary[] = [
    {
      key: "dollar",
      label: "Dollar balance",
      note: usdAmount > 0 ? `${formatDecimal(usdAmount)} USD` : "No dollars entered",
      value: dollarTotal,
    },
    {
      key: "gold",
      label: "Gold reserve",
      note: goldGrams > 0 ? `${formatDecimal(goldGrams)} grams tracked` : "No gold entered",
      value: goldTotal,
    },
    {
      key: "stocks",
      label: "Stocks",
      note: stocksValue > 0 ? "Entered directly in EGP" : "No stock value entered",
      value: stocksValue,
    },
    {
      key: "cash",
      label: "Cash",
      note:
        cashEntries.length > 0
          ? `${cashEntries.length} cash ${cashEntries.length === 1 ? "line" : "lines"} tracked`
          : "No cash entries entered",
      value: cash,
    },
    {
      key: "certificate",
      label: "Bank certificates",
      note: bankCertificates > 0 ? "Entered directly in EGP" : "No certificate value entered",
      value: bankCertificates,
    },
  ];

  const sortedHoldings = [...holdings].sort((left, right) => right.value - left.value);
  const largestHolding = sortedHoldings.find((item) => item.value > 0) ?? null;

  return {
    usdAmount,
    usdRate,
    goldGrams,
    goldPricePerGram,
    dollarTotal,
    goldTotal,
    stocksValue,
    cash,
    cashEntries,
    cashEntryCount: cashEntries.length,
    bankCertificates,
    total,
    holdings,
    sortedHoldings,
    largestHolding,
    liquidValue: roundAmount(cash + goldTotal + stocksValue),
    defensiveValue: roundAmount(goldTotal + bankCertificates),
    growthValue: roundAmount(stocksValue),
  };
}

export type PortfolioTotals = ReturnType<typeof calculatePortfolio>;

export function hasUnsavedChanges(draft: PortfolioFields, saved: PortfolioFields) {
  return JSON.stringify(sanitizePortfolio(draft, false)) !== JSON.stringify(sanitizePortfolio(saved, false));
}
