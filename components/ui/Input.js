import Field, { inputClasses } from './Field';
import { cn } from '@/utils/cn';

export default function Input({ label, id, error, hint, required, className, ...props }) {
  return (
    <Field label={label} htmlFor={id} error={error} hint={hint} required={required} className={className}>
      <input id={id} className={inputClasses(Boolean(error))} aria-invalid={Boolean(error)} {...props} />
    </Field>
  );
}

export function Textarea({ label, id, error, hint, required, className, rows = 4, ...props }) {
  return (
    <Field label={label} htmlFor={id} error={error} hint={hint} required={required} className={className}>
      <textarea
        id={id}
        rows={rows}
        className={cn(inputClasses(Boolean(error)), 'min-h-[110px] resize-y')}
        aria-invalid={Boolean(error)}
        {...props}
      />
    </Field>
  );
}

export function Select({
  label,
  id,
  error,
  hint,
  required,
  className,
  options = [],
  placeholder,
  children,
  ...props
}) {
  return (
    <Field label={label} htmlFor={id} error={error} hint={hint} required={required} className={className}>
      <select
        id={id}
        className={cn(inputClasses(Boolean(error)), 'appearance-none pr-8')}
        aria-invalid={Boolean(error)}
        {...props}
      >
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((option) => {
          const value = typeof option === 'string' ? option : option.value;
          const text = typeof option === 'string' ? option : option.label;
          return (
            <option key={value} value={value}>
              {text}
            </option>
          );
        })}
        {children}
      </select>
    </Field>
  );
}
