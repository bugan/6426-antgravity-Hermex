import React, { forwardRef } from 'react';

export interface CampoDeTextoProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
}

export const CampoDeTexto = forwardRef<HTMLInputElement, CampoDeTextoProps>(({
  label,
  error,
  className = '',
  id,
  type = 'text',
  ...props
}, ref) => {
  const inputId = id || `input-${label.toLowerCase().replace(/\s+/g, '-')}`;

  return (
    <div className={`flex flex-col gap-xxs w-full text-left ${className}`}>
      <label
        htmlFor={inputId}
        className="font-inter text-body-md text-neutral-text font-normal"
      >
        {label}
      </label>
      <input
        ref={ref}
        id={inputId}
        type={type}
        className={`
          w-full px-md py-[12px] bg-white border rounded-xs font-inter text-body-md text-neutral-black
          transition-colors duration-200 focus:outline-none
          ${error 
            ? 'border-feedback-negative focus:border-feedback-negative focus:ring-1 focus:ring-feedback-negative' 
            : 'border-neutral-text hover:border-primary-light focus:border-color-focus focus:ring-1 focus:ring-color-focus active:border-primary-dark'
          }
          placeholder:text-neutral-details/80
        `}
        aria-invalid={!!error}
        aria-describedby={error ? `${inputId}-error` : undefined}
        {...props}
      />
      {error && (
        <span
          id={`${inputId}-error`}
          className="font-inter text-body-xs text-feedback-negative font-normal"
        >
          {error}
        </span>
      )}
    </div>
  );
});

CampoDeTexto.displayName = 'CampoDeTexto';
