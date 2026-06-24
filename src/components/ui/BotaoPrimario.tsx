import React from 'react';

interface BotaoPrimarioProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  icone?: string;
  loading?: boolean;
}

export const BotaoPrimario: React.FC<BotaoPrimarioProps> = ({
  children,
  icone,
  loading = false,
  className = '',
  disabled,
  ...props
}) => {
  return (
    <button
      disabled={disabled || loading}
      className={`
        inline-flex items-center justify-center gap-xs px-md py-[12px]
        font-inter text-body-md font-medium text-white
        bg-primary hover:bg-primary-light hover:text-neutral-text
        focus:outline-none focus:ring-2 focus:ring-color-focus
        active:bg-primary-dark active:text-white
        disabled:opacity-50 disabled:cursor-not-allowed disabled:bg-primary disabled:text-white
        rounded-xs transition-colors duration-200
        ${className}
      `}
      {...props}
    >
      {loading ? (
        <span className="material-icons animate-spin text-body-md">sync</span>
      ) : (
        icone && <span className="material-icons text-body-md">{icone}</span>
      )}
      <span>{children}</span>
    </button>
  );
};
