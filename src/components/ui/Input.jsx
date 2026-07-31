import { useId } from "react";

export default function Input({
  label,
  icon: Icon,
  className = "",
  containerClassName = "",
  id,
  error,
  rightElement,
  ...props
}) {
  const genId = useId();
  const inputId = id || genId;
  const errorId = error ? `${inputId}-error` : undefined;

  return (
    <div className={containerClassName}>
      {label && (
        <label
          htmlFor={inputId}
          className="block text-xs font-semibold text-volu-muted mb-1.5 ml-1"
        >
          {label}
        </label>
      )}
      <div className="relative">
        {Icon && (
          <Icon
            className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-volu-muted"
            aria-hidden
          />
        )}
        <input
          id={inputId}
          aria-invalid={error ? true : undefined}
          aria-describedby={errorId}
          className={`w-full bg-volu-surface border ${error ? "border-volu-rose" : "border-volu-border"} text-volu-ink ${Icon ? "pl-10" : "px-4"} ${rightElement ? "pr-11" : "pr-4"} py-3 rounded-2xl outline-none focus:border-volu-emerald focus:ring-2 focus:ring-volu-emerald/20 transition placeholder:text-volu-muted/60 text-sm ${className}`}
          {...props}
        />
        {rightElement ? (
          <div className="absolute right-2 top-1/2 -translate-y-1/2">
            {rightElement}
          </div>
        ) : null}
      </div>
      {error ? (
        <p id={errorId} className="mt-1.5 ml-1 text-xs text-volu-rose" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
