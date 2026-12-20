import type { ReactNode } from "react";
import type { HoldingTone } from "../../lib/portfolio";
import { CurrencyValue } from "./fields";

type HoldingCardProps = {
  tone: HoldingTone;
  title: string;
  hint: string;
  total: number;
  totalLabel: string;
  badge: string;
  delay: number;
  children: ReactNode;
};

export function HoldingCard({ tone, title, hint, total, totalLabel, badge, delay, children }: HoldingCardProps) {
  return (
    <article className={`holding-card holding-card--${tone}`} style={{ animationDelay: `${delay}ms` }}>
      <header className="holding-card__header">
        <div>
          <span className="holding-card__kicker">{badge}</span>
          <h3>{title}</h3>
        </div>
        <span className="holding-card__badge">{tone}</span>
      </header>

      <p className="holding-card__hint">{hint}</p>

      <div className="holding-card__body">{children}</div>

      <footer className="holding-card__footer">
        <span>{totalLabel}</span>
        <CurrencyValue className="holding-card__total" value={total} />
      </footer>
    </article>
  );
}
