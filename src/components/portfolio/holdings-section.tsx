import type { CashEntry, PortfolioFields } from "../../portfolio";
import { formatCurrency, formatDecimal } from "../../lib/format";
import type { PortfolioTotals } from "../../lib/portfolio";
import { CashEditor } from "./cash-editor";
import { InputField, Readout } from "./fields";
import { HoldingCard } from "./holding-card";

type HoldingsSectionProps = {
  portfolio: PortfolioTotals;
  draft: PortfolioFields;
  isEditing: boolean;
  onUpdateField: (field: keyof PortfolioFields, value: string) => void;
  onUpdateCashEntry: (entryId: string, field: keyof Omit<CashEntry, "id">, value: string) => void;
  onAddCashEntry: () => void;
  onMoveCashEntry: (entryId: string, direction: "up" | "down") => void;
  onDeleteCashEntry: (entryId: string) => void;
};

export function HoldingsSection({
  portfolio,
  draft,
  isEditing,
  onUpdateField,
  onUpdateCashEntry,
  onAddCashEntry,
  onMoveCashEntry,
  onDeleteCashEntry,
}: HoldingsSectionProps) {
  const cashEntries = isEditing ? draft.cashEntries : portfolio.cashEntries;

  return (
    <section className="panel">
      <div className="panel-heading">
        <div>
          <p className="panel-heading__eyebrow">Holdings</p>
          <h2>Allocation inputs</h2>
        </div>
        <p className="panel-heading__text">
          The summary updates live while you edit, but only the saved snapshot stays after refresh.
        </p>
      </div>

      <div className="holdings-grid">
        <HoldingCard
          tone="dollar"
          title="Dollar position"
          hint="Track your USD amount and the current EGP exchange rate."
          total={portfolio.dollarTotal}
          totalLabel="Converted total"
          badge="FX hedge"
          delay={80}>
          {isEditing ? (
            <div className="input-grid">
              <InputField label="Dollar amount" suffix="USD" value={draft.usdAmount} onChange={(value) => onUpdateField("usdAmount", value)} />
              <InputField label="EGP per dollar" suffix="EGP" value={draft.usdRate} onChange={(value) => onUpdateField("usdRate", value)} />
            </div>
          ) : (
            <div className="readout-list">
              <Readout label="Dollar amount" value={`${formatDecimal(portfolio.usdAmount)} USD`} />
              <Readout label="Exchange rate" value={`${formatDecimal(portfolio.usdRate)} EGP`} />
            </div>
          )}
        </HoldingCard>

        <HoldingCard
          tone="gold"
          title="Gold reserve"
          hint="Enter the weight in grams and the current spot price per gram."
          total={portfolio.goldTotal}
          totalLabel="Computed value"
          badge="Hard asset"
          delay={140}>
          {isEditing ? (
            <div className="input-grid">
              <InputField label="Gold weight" suffix="grams" value={draft.goldGrams} onChange={(value) => onUpdateField("goldGrams", value)} />
              <InputField
                label="Price per gram"
                suffix="EGP"
                value={draft.goldPricePerGram}
                onChange={(value) => onUpdateField("goldPricePerGram", value)}
              />
            </div>
          ) : (
            <div className="readout-list">
              <Readout label="Gold weight" value={`${formatDecimal(portfolio.goldGrams)} grams`} />
              <Readout label="Price per gram" value={`${formatDecimal(portfolio.goldPricePerGram)} EGP`} />
            </div>
          )}
        </HoldingCard>

        <HoldingCard
          tone="stocks"
          title="Stocks value"
          hint="Keep the market value of your stock holdings directly in EGP."
          total={portfolio.stocksValue}
          totalLabel="Entered total"
          badge="Growth"
          delay={200}>
          {isEditing ? (
            <div className="input-grid">
              <InputField label="Stocks value" suffix="EGP" value={draft.stocksValue} onChange={(value) => onUpdateField("stocksValue", value)} />
            </div>
          ) : (
            <div className="readout-list">
              <Readout label="Stocks value" value={formatCurrency(portfolio.stocksValue)} />
            </div>
          )}
        </HoldingCard>

        <HoldingCard
          tone="cash"
          title="Cash on hand"
          hint="Split liquid EGP cash into as many named lines as you want, then let the card total them."
          total={portfolio.cash}
          totalLabel="Combined total"
          badge="Liquid"
          delay={260}>
          <CashEditor
            entries={cashEntries}
            isEditing={isEditing}
            onUpdateEntry={onUpdateCashEntry}
            onAddEntry={onAddCashEntry}
            onMoveEntry={onMoveCashEntry}
            onDeleteEntry={onDeleteCashEntry}
          />
        </HoldingCard>

        <HoldingCard
          tone="certificate"
          title="Bank certificates"
          hint="Keep the value of certificates directly in EGP for the fixed-income side."
          total={portfolio.bankCertificates}
          totalLabel="Entered total"
          badge="Income"
          delay={320}>
          {isEditing ? (
            <div className="input-grid">
              <InputField
                label="Certificates value"
                suffix="EGP"
                value={draft.bankCertificates}
                onChange={(value) => onUpdateField("bankCertificates", value)}
              />
            </div>
          ) : (
            <div className="readout-list">
              <Readout label="Certificates value" value={formatCurrency(portfolio.bankCertificates)} />
            </div>
          )}
        </HoldingCard>
      </div>
    </section>
  );
}
