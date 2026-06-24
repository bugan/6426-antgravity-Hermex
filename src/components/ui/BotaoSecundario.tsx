import React from 'react';

interface BotaoSecundarioProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  icone?: string;
  loading?: boolean;
}

export const BotaoSecundario: React.FC<BotaoSecundarioProps> = ({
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
        bg-secondary hover:bg-secondary-dark
        focus:outline-none focus:ring-2 focus:ring-color-focus
        active:bg-secondary-light
        disabled:opacity-50 disabled:cursor-not-allowed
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
