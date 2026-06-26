import React from "react";

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
}

export function Input({ label, error, hint, className = "", id, ...props }: InputProps) {
  const inputId = id || props.name;
  return (
    <div className="flex flex-col gap-1.5 mb-4">
      {label && (
        <label
          htmlFor={inputId}
          className="text-sm font-semibold text-ink-600 tracking-wide"
        >
          {label}
        </label>
      )}
      <input
        id={inputId}
        className={[
          "w-full px-4 py-2.5 rounded-xl",
          "bg-white border text-ink-800 text-sm",
          "transition-all duration-200 outline-none",
          error
            ? "border-danger focus:ring-2 focus:ring-danger/25"
            : "border-chalk-300 focus:border-primary focus:ring-2 focus:ring-primary/20",
          "placeholder:text-ink-300",
          className,
        ].join(" ")}
        {...props}
      />
      {hint && !error && (
        <p className="text-xs text-ink-400">{hint}</p>
      )}
      {error && (
        <p className="text-xs text-danger font-medium flex items-center gap-1">
          <svg className="w-3 h-3 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
          </svg>
          {error}
        </p>
      )}
    </div>
  );
}

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
}

export function Select({ label, error, className = "", id, children, ...props }: SelectProps) {
  const selectId = id || props.name;
  return (
    <div className="flex flex-col gap-1.5 mb-4">
      {label && (
        <label htmlFor={selectId} className="text-sm font-semibold text-ink-600 tracking-wide">
          {label}
        </label>
      )}
      <select
        id={selectId}
        className={[
          "w-full px-4 py-2.5 rounded-xl",
          "bg-white border text-ink-800 text-sm",
          "transition-all duration-200 outline-none appearance-none cursor-pointer",
          error
            ? "border-danger focus:ring-2 focus:ring-danger/25"
            : "border-chalk-300 focus:border-primary focus:ring-2 focus:ring-primary/20",
          className,
        ].join(" ")}
        {...props}
      >
        {children}
      </select>
      {error && <p className="text-xs text-danger font-medium">{error}</p>}
    </div>
  );
}
