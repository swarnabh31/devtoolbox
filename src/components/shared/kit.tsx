import React from "react";
import { Download } from "lucide-react";
import { CopyButton } from "./CopyButton";
import { downloadFile } from "../../utils/download";

/* ------------------------------------------------------------------ */
/* Layout primitives                                                   */
/* ------------------------------------------------------------------ */

export const ControlsBar: React.FC<{
  children: React.ReactNode;
  className?: string;
}> = ({ children, className = "" }) => (
  <div
    className={`flex flex-wrap items-center justify-between gap-3 p-4 bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl text-xs font-medium ${className}`}
  >
    {children}
  </div>
);

export const Pane: React.FC<{
  title: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  actions?: React.ReactNode;
}> = ({ title, children, className = "", actions }) => (
  <div
    className={`bg-neutral-100 dark:bg-neutral-900/60 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-5 space-y-4 ${className}`}
  >
    <div className="flex items-center justify-between gap-2">
      <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-600 dark:text-neutral-400">
        {title}
      </h3>
      {actions}
    </div>
    {children}
  </div>
);

export const Field: React.FC<{
  label: string;
  children: React.ReactNode;
  className?: string;
  hint?: string;
}> = ({ label, children, className = "", hint }) => (
  <div className={className}>
    <label className="block text-xs font-semibold text-neutral-500 dark:text-neutral-400 mb-1.5">
      {label}
    </label>
    {children}
    {hint && (
      <p className="text-[11px] text-neutral-400 dark:text-neutral-500 mt-1">{hint}</p>
    )}
  </div>
);

/* ------------------------------------------------------------------ */
/* Input controls                                                      */
/* ------------------------------------------------------------------ */

const inputBase =
  "w-full px-3 py-2 bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 rounded-xl text-sm font-mono focus:outline-hidden focus:ring-2 focus:ring-blue-500 text-neutral-900 dark:text-white disabled:opacity-50";

export const TextInput: React.FC<React.InputHTMLAttributes<HTMLInputElement>> = (props) => (
  <input {...props} className={`${inputBase} ${props.className ?? ""}`} />
);

export const NumberInput: React.FC<React.InputHTMLAttributes<HTMLInputElement>> = (props) => (
  <input
    type="number"
    {...props}
    className={`${inputBase} ${props.className ?? ""}`}
  />
);

export const TextArea: React.FC<React.TextareaHTMLAttributes<HTMLTextAreaElement>> = (props) => (
  <textarea
    {...props}
    className={`w-full p-4 bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl text-sm font-mono focus:outline-hidden focus:ring-2 focus:ring-blue-500 text-neutral-900 dark:text-white resize-y ${
      props.className ?? ""
    }`}
  />
);

export const SelectInput: React.FC<{
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
  className?: string;
}> = ({ value, onChange, options, className = "" }) => (
  <select
    value={value}
    onChange={(e) => onChange(e.target.value)}
    className={`${inputBase} cursor-pointer ${className}`}
  >
    {options.map((opt) => (
      <option key={opt.value} value={opt.value}>
        {opt.label}
      </option>
    ))}
  </select>
);

export const CheckInput: React.FC<{
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  hint?: string;
  className?: string;
}> = ({ label, checked, onChange, hint, className = "" }) => (
  <label className={`flex items-start gap-2.5 cursor-pointer select-none ${className}`}>
    <input
      type="checkbox"
      checked={checked}
      onChange={(e) => onChange(e.target.checked)}
      className="mt-0.5 w-4 h-4 rounded-md accent-blue-600"
    />
    <span className="text-xs font-medium text-neutral-700 dark:text-neutral-300">
      {label}
      {hint && <span className="block text-[11px] text-neutral-400 mt-0.5">{hint}</span>}
    </span>
  </label>
);

export const ToggleInput: React.FC<{
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  hint?: string;
  className?: string;
}> = ({ label, checked, onChange, hint, className = "" }) => (
  <label className={`flex items-center justify-between gap-3 cursor-pointer select-none ${className}`}>
    <span className="text-xs font-medium text-neutral-700 dark:text-neutral-300">
      {label}
      {hint && <span className="block text-[11px] text-neutral-400 mt-0.5">{hint}</span>}
    </span>
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`relative w-10 h-6 rounded-full transition-colors shrink-0 ${
        checked ? "bg-blue-600" : "bg-neutral-300 dark:bg-neutral-700"
      }`}
    >
      <span
        className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${
          checked ? "translate-x-[18px]" : "translate-x-0.5"
        }`}
      />
    </button>
  </label>
);

export const SliderInput: React.FC<{
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (value: number) => void;
  suffix?: string;
  className?: string;
}> = ({ label, value, min, max, step = 1, onChange, suffix = "", className = "" }) => (
  <div className={className}>
    <div className="flex items-center justify-between mb-1.5">
      <label className="text-xs font-semibold text-neutral-500 dark:text-neutral-400">
        {label}
      </label>
      <span className="text-xs font-mono text-blue-600 dark:text-blue-400">
        {value}
        {suffix}
      </span>
    </div>
    <input
      type="range"
      min={min}
      max={max}
      step={step}
      value={value}
      onChange={(e) => onChange(Number(e.target.value))}
      className="w-full accent-blue-600 cursor-pointer"
    />
  </div>
);

export const RadioGroup: React.FC<{
  name: string;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
  className?: string;
}> = ({ name, value, onChange, options, className = "" }) => (
  <div className={`flex flex-wrap gap-2 ${className}`}>
    {options.map((opt) => {
      const selected = value === opt.value;
      return (
        <button
          key={opt.value}
          type="button"
          onClick={() => onChange(opt.value)}
          className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition-colors ${
            selected
              ? "bg-blue-600 text-white border-blue-600"
              : "bg-white dark:bg-neutral-800 border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-700"
          }`}
        >
          <input
            type="radio"
            name={name}
            value={opt.value}
            checked={selected}
            onChange={() => onChange(opt.value)}
            className="sr-only"
          />
          {opt.label}
        </button>
      );
    })}
  </div>
);

/* ------------------------------------------------------------------ */
/* Buttons                                                             */
/* ------------------------------------------------------------------ */

export const PrimaryButton: React.FC<React.ButtonHTMLAttributes<HTMLButtonElement>> = ({
  className = "",
  ...props
}) => (
  <button
    {...props}
    className={`inline-flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold transition-colors disabled:opacity-40 disabled:cursor-not-allowed ${className}`}
  />
);

export const SecondaryButton: React.FC<React.ButtonHTMLAttributes<HTMLButtonElement>> = ({
  className = "",
  ...props
}) => (
  <button
    {...props}
    className={`inline-flex items-center gap-1.5 px-4 py-2 bg-neutral-200 dark:bg-neutral-800 hover:bg-neutral-300 dark:hover:bg-neutral-700 text-neutral-800 dark:text-neutral-200 rounded-xl text-xs font-semibold transition-colors disabled:opacity-40 disabled:cursor-not-allowed ${className}`}
  />
);

/* ------------------------------------------------------------------ */
/* Output primitives                                                   */
/* ------------------------------------------------------------------ */

export const StatCard: React.FC<{
  label: string;
  value: React.ReactNode;
  accent?: string;
  hint?: string;
}> = ({ label, value, accent = "text-blue-600 dark:text-blue-400", hint }) => (
  <div className="bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-4 text-center">
    <p className={`text-2xl font-bold ${accent}`}>{value}</p>
    <p className="text-xs text-neutral-500 font-medium mt-1">{label}</p>
    {hint && <p className="text-[10px] text-neutral-400 mt-0.5">{hint}</p>}
  </div>
);

export const CodeOutput: React.FC<{
  value: string;
  filename?: string;
  label?: string;
  emptyPlaceholder?: string;
  className?: string;
}> = ({
  value,
  filename = "output.txt",
  label = "Output",
  emptyPlaceholder = "Enter input above to see results.",
  className = "",
}) => {
  const hasOutput = value.length > 0;
  return (
    <div className={`space-y-2 ${className}`}>
      <div className="flex items-center justify-between">
        <label className="text-xs font-bold uppercase tracking-wider text-neutral-600 dark:text-neutral-400">
          {label}
        </label>
        <CopyButton value={value} label="Copy" />
      </div>
      <div className="relative">
        {hasOutput && (
          <button
            onClick={() => downloadFile(value, filename)}
            aria-label="Download output"
            className="absolute top-3 right-3 z-10 p-1.5 rounded-lg bg-neutral-800/80 hover:bg-neutral-700 text-neutral-300 transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
          </button>
        )}
        {hasOutput ? (
          <pre className="w-full p-4 pr-12 bg-neutral-900 text-emerald-400 border border-neutral-800 rounded-2xl font-mono text-xs overflow-x-auto min-h-[120px] max-h-[480px]">
            {value}
          </pre>
        ) : (
          <div className="w-full p-6 border-2 border-dashed border-neutral-200 dark:border-neutral-800 rounded-2xl text-center text-xs text-neutral-400">
            {emptyPlaceholder}
          </div>
        )}
      </div>
    </div>
  );
};