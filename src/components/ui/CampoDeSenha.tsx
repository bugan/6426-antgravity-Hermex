import React, { useState, forwardRef } from 'react';

export interface CampoDeSenhaProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
}

export const CampoDeSenha = forwardRef<HTMLInputElement, CampoDeSenhaProps>(({
  label,
  error,
  className = '',
  id,
  ...props
}, ref) => {
  const [showPassword, setShowPassword] = useState(false);
  const inputId = id || `input-${label.toLowerCase().replace(/\s+/g, '-')}`;

  const toggleVisibility = (e: React.MouseEvent) => {
    e.preventDefault();
    setShowPassword(!showPassword);
  };

  return (
    <div className={`flex flex-col gap-xxs w-full text-left ${className}`}>
      <label
        htmlFor={inputId}
        className="font-inter text-body-md text-neutral-text font-normal"
      >
        {label}
      </label>
      <div className="relative w-full">
        <input
          ref={ref}
          id={inputId}
          type={showPassword ? 'text' : 'password'}
          className={`
            w-full pl-md pr-xl py-[12px] bg-white border rounded-xs font-inter text-body-md text-neutral-black
            transition-colors duration-200 focus:outline-none
            ${error 
              ? 'border-feedback-negative focus:border-feedback-negative focus:ring-1 focus:ring-feedback-negative' 
              : 'border-neutral-text hover:border-primary-light focus:border-color-focus focus:ring-1 focus:ring-color-focus active:border-primary-dark'
            }
          `}
          aria-invalid={!!error}
          aria-describedby={error ? `${inputId}-error` : undefined}
          {...props}
        />
        <button
          type="button"
          onClick={toggleVisibility}
          className="absolute right-md top-1/2 -translate-y-1/2 text-neutral-text hover:text-primary transition-colors focus:outline-none focus:text-color-focus"
          aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
        >
          <span className="material-icons select-none">
            {showPassword ? 'visibility_off' : 'visibility'}
          </span>
        </button>
      </div>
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

CampoDeSenha.displayName = 'CampoDeSenha';
