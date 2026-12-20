import type { CashEntry } from "../../portfolio";
import { formatCurrency, parseAmount } from "../../lib/format";
import { InputField } from "./fields";

type CashEditorProps = {
  entries: CashEntry[];
  isEditing: boolean;
  onUpdateEntry: (entryId: string, field: keyof Omit<CashEntry, "id">, value: string) => void;
  onAddEntry: () => void;
  onMoveEntry: (entryId: string, direction: "up" | "down") => void;
  onDeleteEntry: (entryId: string) => void;
};

export function CashEditor({
  entries,
  isEditing,
  onUpdateEntry,
  onAddEntry,
  onMoveEntry,
  onDeleteEntry,
}: CashEditorProps) {
  if (!isEditing) {
    return (
      <div className="cash-readout-list">
        {entries.length > 0 ? (
          entries.map((entry, index) => (
            <div className="cash-readout" key={entry.id}>
              <div>
                <strong>{entry.note.trim() || `Cash line ${index + 1}`}</strong>
                <span>EGP cash entry</span>
              </div>
              <strong>{formatCurrency(parseAmount(entry.amount))}</strong>
            </div>
          ))
        ) : (
          <div className="empty-inline">No cash entries saved yet.</div>
        )}
      </div>
    );
  }

  return (
    <div className="cash-entry-list">
      {entries.length > 0 ? (
        entries.map((entry, index) => (
          <div className="cash-entry-row" key={entry.id}>
            <div className="cash-entry-order">
              <span className="cash-entry-order__label">{`#${index + 1}`}</span>
              <div className="cash-entry-order__actions">
                <button
                  type="button"
                  className="icon-button icon-button--sort"
                  onClick={() => onMoveEntry(entry.id, "up")}
                  aria-label={`Move cash line ${index + 1} up`}
                  disabled={index === 0}>
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M12 5.5 5.5 12l1.4 1.4 4.1-4.1V20h2V9.3l4.1 4.1 1.4-1.4L12 5.5Z" fill="currentColor" />
                  </svg>
                </button>

                <button
                  type="button"
                  className="icon-button icon-button--sort"
                  onClick={() => onMoveEntry(entry.id, "down")}
                  aria-label={`Move cash line ${index + 1} down`}
                  disabled={index === entries.length - 1}>
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="m12 18.5 6.5-6.5-1.4-1.4-4.1 4.1V4h-2v10.7l-4.1-4.1L5.5 12 12 18.5Z" fill="currentColor" />
                  </svg>
                </button>

                <button
                  type="button"
                  className="icon-button"
                  onClick={() => onDeleteEntry(entry.id)}
                  aria-label={`Delete cash line ${index + 1}`}>
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      d="M9 3h6l1 2h4v2H4V5h4l1-2Zm1 7h2v7h-2v-7Zm4 0h2v7h-2v-7ZM7 10h2v7H7v-7Zm1 10h8a2 2 0 0 0 2-2V8H6v10a2 2 0 0 0 2 2Z"
                      fill="currentColor"
                    />
                  </svg>
                </button>
              </div>
            </div>

            <label className="input-field">
              <span>{`Note ${index + 1}`}</span>
              <div className="input-shell">
                <input
                  type="text"
                  placeholder="Wallet, drawer, account..."
                  value={entry.note}
                  onChange={(event) => onUpdateEntry(entry.id, "note", event.target.value)}
                />
              </div>
            </label>

            <InputField
              label="Amount"
              suffix="EGP"
              value={entry.amount}
              onChange={(value) => onUpdateEntry(entry.id, "amount", value)}
            />
          </div>
        ))
      ) : (
        <div className="empty-inline">
          No cash lines yet. Add one and the total will be calculated automatically.
        </div>
      )}

      <button type="button" className="button button--ghost button--add-row" onClick={onAddEntry}>
        Add cash line
      </button>
    </div>
  );
}
