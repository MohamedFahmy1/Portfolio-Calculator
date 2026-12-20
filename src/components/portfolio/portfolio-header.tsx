import { formatCurrency, formatSavedAt } from "../../lib/format";
import type { PortfolioTotals } from "../../lib/portfolio";
import { CurrencyValue } from "./fields";

type PortfolioHeaderProps = {
  portfolio: PortfolioTotals;
  savedAt: string | null;
  isEditing: boolean;
  isSaving: boolean;
  isSigningOut: boolean;
  unsavedChanges: boolean;
  syncError: string | null;
  onEdit: () => void;
  onCancel: () => void;
  onSave: () => void;
  onSignOut: () => void;
};

export function PortfolioHeader({
  portfolio,
  savedAt,
  isEditing,
  isSaving,
  isSigningOut,
  unsavedChanges,
  syncError,
  onEdit,
  onCancel,
  onSave,
  onSignOut,
}: PortfolioHeaderProps) {
  return (
    <header className="hero">
      <section className="hero-copy panel panel--transparent">
        <p className="hero-copy__eyebrow">Personal portfolio calculator</p>
        <h1>Read every asset through one EGP lens.</h1>
        <p className="hero-copy__text">
          Dollar and gold positions are converted live into Egyptian pounds, while stocks, cash entries, and bank
          certificates stay as direct EGP inputs. Your saved snapshot is available across browsers and on mobile.
        </p>

        <div className="hero-copy__actions">
          {isEditing ? (
            <>
              <button type="button" className="button button--ghost" onClick={onCancel}>
                Cancel draft
              </button>
              <button
                type="button"
                className="button button--primary"
                onClick={() => void onSave()}
                disabled={!unsavedChanges || isSaving || isSigningOut}>
                {isSaving ? "Saving..." : "Save snapshot"}
              </button>
            </>
          ) : (
            <button type="button" className="button button--primary" onClick={onEdit}>
              Edit portfolio
            </button>
          )}
          <button
            type="button"
            className="button button--ghost"
            onClick={() => void onSignOut()}
            disabled={isSigningOut || isSaving}>
            {isSigningOut ? "Signing out..." : "Sign out"}
          </button>
        </div>

        <div className="hero-copy__status">
          <span className={`status-chip ${isEditing ? "status-chip--editing" : "status-chip--saved"}`}>
            {isEditing ? "Editing draft" : "Viewing saved snapshot"}
          </span>
          <span className="status-chip status-chip--saved">Authenticated session</span>
          {syncError ? <span className="status-chip status-chip--error">{syncError}</span> : null}
        </div>
      </section>

      <aside className="hero-summary">
        <span className="hero-summary__label">Portfolio total</span>
        <CurrencyValue className="hero-summary__total" value={portfolio.total} />
        <p className="hero-summary__caption">
          Every figure below is normalized to EGP, so the headline number stays immediately comparable.
        </p>

        <div className="hero-summary__grid">
          <div className="hero-stat">
            <span>Dollar value in EGP</span>
            <strong>{formatCurrency(portfolio.dollarTotal)}</strong>
          </div>
          <div className="hero-stat">
            <span>Gold value in EGP</span>
            <strong>{formatCurrency(portfolio.goldTotal)}</strong>
          </div>
          <div className="hero-stat">
            <span>Liquid exposure</span>
            <strong>{formatCurrency(portfolio.liquidValue)}</strong>
          </div>
          <div className="hero-stat">
            <span>Last saved</span>
            <strong>{formatSavedAt(savedAt)}</strong>
          </div>
        </div>
      </aside>
    </header>
  );
}
