import { formatCurrency } from "../../lib/format";

export type InputFieldProps = {
  label: string;
  suffix: string;
  step?: string;
  value: string;
  onChange: (value: string) => void;
  [key: string]: unknown;
};

export function InputField({ label, suffix, step = "0.01", value, onChange, ...props }: InputFieldProps) {
  return (
    <label className="input-field">
      <span>{label}</span>
      <div className="input-shell">
        <input
          type="number"
          min="0"
          step={step}
          inputMode="decimal"
          placeholder="0"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          {...props}
        />
        <small>{suffix}</small>
      </div>
    </label>
  );
}

type ReadoutProps = {
  label: string;
  value: string;
};

export function Readout({ label, value }: ReadoutProps) {
  return (
    <div className="readout">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

type CurrencyValueProps = {
  className?: string;
  value: number;
};

export function CurrencyValue({ className, value }: CurrencyValueProps) {
  return <span className={className}>{formatCurrency(value)}</span>;
}
