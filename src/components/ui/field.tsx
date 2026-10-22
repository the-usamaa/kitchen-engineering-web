import { useId, type InputHTMLAttributes } from "react";

import { controlClass, describedBy, FormControl } from "./form-control";

type FieldProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  error?: string;
  help?: string;
};

/** Label + input + help + error, wired with ids for screen readers. */
export function Field({ label, error, help, className = "", id, ...props }: FieldProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;

  return (
    <FormControl id={inputId} label={label} help={help} error={error}>
      <input
        id={inputId}
        {...describedBy(inputId, help, error)}
        className={`${controlClass} min-h-10 ${className}`}
        {...props}
      />
    </FormControl>
  );
}
