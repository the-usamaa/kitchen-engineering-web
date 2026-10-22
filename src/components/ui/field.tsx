import { useId, type InputHTMLAttributes } from "react";

type FieldProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  error?: string;
  help?: string;
};

/** Label + input + help + error, wired with ids for screen readers. */
export function Field({ label, error, help, className = "", id, ...props }: FieldProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const helpId = help ? `${inputId}-help` : undefined;
  const errorId = error ? `${inputId}-error` : undefined;

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={inputId} className="text-sm font-medium">
        {label}
      </label>
      <input
        id={inputId}
        aria-invalid={error ? true : undefined}
        aria-describedby={[helpId, errorId].filter(Boolean).join(" ") || undefined}
        className={`border-border bg-surface focus-visible:outline-focus aria-invalid:border-danger min-h-10 rounded-md border px-3 text-sm focus-visible:outline-2 focus-visible:outline-offset-1 ${className}`}
        {...props}
      />
      {help && (
        <p id={helpId} className="text-muted text-xs">
          {help}
        </p>
      )}
      {error && (
        <p id={errorId} className="text-danger text-xs">
          {error}
        </p>
      )}
    </div>
  );
}
