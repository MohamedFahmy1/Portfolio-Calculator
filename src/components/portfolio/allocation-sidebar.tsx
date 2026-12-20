import { formatCurrency } from "../../lib/format";
import type { PortfolioTotals } from "../../lib/portfolio";

type AllocationSidebarProps = {
  portfolio: PortfolioTotals;
  largestHoldingShare: number;
};

export function AllocationSidebar({ portfolio, largestHoldingShare }: AllocationSidebarProps) {
  const totalHoldings = portfolio.total || 1;

  return (
    <aside className="sidebar">
      <section className="panel">
        <div className="panel-heading panel-heading--stacked">
          <div>
            <p className="panel-heading__eyebrow">Mix</p>
            <h2>Allocation map</h2>
          </div>
          <p className="panel-heading__text">
            Your portfolio split updates from the current saved view or live draft, depending on the mode.
          </p>
        </div>

        {portfolio.total > 0 ? (
          <>
            <div className="allocation-bar" aria-hidden="true">
              {portfolio.sortedHoldings.map((item) => (
                <span
                  key={item.key}
                  className={`allocation-bar__segment allocation-bar__segment--${item.key}`}
                  style={{ flexGrow: item.value }}
                />
              ))}
            </div>

            <div className="allocation-list">
              {portfolio.sortedHoldings.map((item) => {
                const share = (item.value / totalHoldings) * 100;

                return (
                  <div className="allocation-item" key={item.key}>
                    <span className={`allocation-item__dot allocation-item__dot--${item.key}`} />
                    <div>
                      <strong>{item.label}</strong>
                      <p>{item.note}</p>
                    </div>
                    <div className="allocation-item__meta">
                      <strong>{formatCurrency(item.value)}</strong>
                      <span>{share.toFixed(1)}%</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        ) : (
          <div className="empty-state">Add any holding to see the portfolio split and allocation signals.</div>
        )}
      </section>

      <section className="panel">
        <div className="panel-heading panel-heading--stacked">
          <div>
            <p className="panel-heading__eyebrow">Signals</p>
            <h2>Quick read</h2>
          </div>
          <p className="panel-heading__text">A compact summary for liquidity, defense, and concentration.</p>
        </div>

        <div className="signal-grid">
          <article className="signal-card">
            <span>Liquid position</span>
            <strong>{formatCurrency(portfolio.liquidValue)}</strong>
            <p>Cash on hand, gold, and stocks only.</p>
          </article>

          <article className="signal-card">
            <span>Defensive bucket</span>
            <strong>{formatCurrency(portfolio.defensiveValue)}</strong>
            <p>Gold reserve plus bank certificates.</p>
          </article>

          <article className="signal-card">
            <span>Growth bucket</span>
            <strong>{formatCurrency(portfolio.growthValue)}</strong>
            <p>Stock value entered directly in EGP.</p>
          </article>

          <article className="signal-card">
            <span>Largest line</span>
            <strong>{portfolio.largestHolding ? portfolio.largestHolding.label : "No allocation yet"}</strong>
            <p>
              {portfolio.largestHolding
                ? `${largestHoldingShare.toFixed(1)}% of the portfolio`
                : "Save or enter values to compute the leading allocation."}
            </p>
          </article>
        </div>
      </section>
    </aside>
  );
}
