import * as React from "react";

import { cn } from "@/lib/utils";

export function Eyebrow({ children, className, as: Tag = "p" }: { children: React.ReactNode; className?: string; as?: "p" | "span" | "h2" | "h3" }) {
  return <Tag className={cn("eyebrow text-ink-3", className)}>{children}</Tag>;
}

/** Section opener: index number, label and a hairline that runs to the edge. */
export function SectionMark({ index, label, className, light = false }: { index?: string; label: string; className?: string; light?: boolean }) {
  return (
    <div className={cn("flex items-center gap-5", light ? "text-white/80" : "text-ink-3", className)}>
      {index && <span className="font-display text-[15px] italic tabular">{index}</span>}
      <span className="eyebrow">{label}</span>
      <span className="hairline flex-1" aria-hidden />
    </div>
  );
}

export function Container({ children, className, wide = false }: { children: React.ReactNode; className?: string; wide?: boolean }) {
  return <div className={cn("mx-auto w-full px-5 sm:px-8 lg:px-12", wide ? "max-w-[1680px]" : "max-w-[1360px]", className)}>{children}</div>;
}

const fieldBase =
  "w-full border-0 border-b border-line-2 bg-transparent px-0 py-3 text-[15px] text-ink outline-none transition-colors placeholder:text-ink-3/70 focus:border-ink aria-[invalid=true]:border-danger";

export function FieldLabel({ htmlFor, children, optional }: { htmlFor: string; children: React.ReactNode; optional?: boolean }) {
  return (
    <label htmlFor={htmlFor} className="eyebrow flex items-baseline justify-between gap-2 text-ink-3">
      <span>{children}</span>
      {optional && <span className="text-[9.5px] tracking-[0.2em] text-ink-3">Optional</span>}
    </label>
  );
}

export function FieldError({ id, children }: { id: string; children?: React.ReactNode }) {
  if (!children) return null;
  return (
    <p id={id} className="mt-2 text-[13px] text-danger" role="alert">
      {children}
    </p>
  );
}

type FieldProps = { label: string; error?: string; optional?: boolean; className?: string };

export function TextField({ label, error, optional, className, id, ...props }: FieldProps & React.InputHTMLAttributes<HTMLInputElement> & { id: string }) {
  return (
    <div className={className}>
      <FieldLabel htmlFor={id} optional={optional}>
        {label}
      </FieldLabel>
      <input id={id} aria-invalid={!!error} aria-describedby={error ? `${id}-error` : undefined} className={fieldBase} {...props} />
      <FieldError id={`${id}-error`}>{error}</FieldError>
    </div>
  );
}

export function TextArea({ label, error, optional, className, id, ...props }: FieldProps & React.TextareaHTMLAttributes<HTMLTextAreaElement> & { id: string }) {
  return (
    <div className={className}>
      <FieldLabel htmlFor={id} optional={optional}>
        {label}
      </FieldLabel>
      <textarea id={id} aria-invalid={!!error} aria-describedby={error ? `${id}-error` : undefined} className={cn(fieldBase, "min-h-24 resize-y")} {...props} />
      <FieldError id={`${id}-error`}>{error}</FieldError>
    </div>
  );
}

export function SelectField({
  label,
  error,
  optional,
  className,
  id,
  options,
  ...props
}: FieldProps & React.SelectHTMLAttributes<HTMLSelectElement> & { id: string; options: (string | { value: string; label: string })[] }) {
  return (
    <div className={className}>
      <FieldLabel htmlFor={id} optional={optional}>
        {label}
      </FieldLabel>
      <div className="relative">
        <select id={id} aria-invalid={!!error} className={cn(fieldBase, "appearance-none pr-8")} {...props}>
          {options.map((o) => {
            const opt = typeof o === "string" ? { value: o, label: o } : o;
            return (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            );
          })}
        </select>
        <svg aria-hidden viewBox="0 0 12 8" className="pointer-events-none absolute right-1 top-1/2 w-2.5 -translate-y-1/2 text-ink-3">
          <path d="M1 1.5 6 6.5l5-5" fill="none" stroke="currentColor" strokeWidth="1.2" />
        </svg>
      </div>
      <FieldError id={`${id}-error`}>{error}</FieldError>
    </div>
  );
}

/** − 2 + stepper for guests and party size. */
export function Stepper({
  label,
  value,
  min,
  max,
  onChange,
  note,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (n: number) => void;
  note?: string;
}) {
  return (
    <div className="flex items-center justify-between gap-6 py-3">
      <div>
        <p className="text-[15px] text-ink">{label}</p>
        {note && <p className="text-[12.5px] text-ink-3">{note}</p>}
      </div>
      <div className="flex items-center gap-1" role="group" aria-label={label}>
        <button
          type="button"
          onClick={() => onChange(Math.max(min, value - 1))}
          disabled={value <= min}
          aria-label={`Fewer ${label.toLowerCase()}`}
          className="grid size-9 place-items-center border border-line-2 text-ink transition-colors hover:border-ink disabled:opacity-30"
        >
          <svg viewBox="0 0 10 10" className="w-2.5" aria-hidden>
            <path d="M1 5h8" stroke="currentColor" strokeWidth="1.2" />
          </svg>
        </button>
        <output className="w-9 text-center font-display text-xl tabular" aria-live="polite">
          {value}
        </output>
        <button
          type="button"
          onClick={() => onChange(Math.min(max, value + 1))}
          disabled={value >= max}
          aria-label={`More ${label.toLowerCase()}`}
          className="grid size-9 place-items-center border border-line-2 text-ink transition-colors hover:border-ink disabled:opacity-30"
        >
          <svg viewBox="0 0 10 10" className="w-2.5" aria-hidden>
            <path d="M1 5h8M5 1v8" stroke="currentColor" strokeWidth="1.2" />
          </svg>
        </button>
      </div>
    </div>
  );
}

/** Arrow glyph used on links and buttons; slides on hover of the parent group. */
export function Arrow({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 28 10" aria-hidden className={cn("w-7 shrink-0 transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover/btn:translate-x-1 group-hover:translate-x-1", className)}>
      <path d="M0 5h26M22 1l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1" />
    </svg>
  );
}
