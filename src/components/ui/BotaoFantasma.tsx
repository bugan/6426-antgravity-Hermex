import React from 'react';

interface BotaoFantasmaProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  icone?: string;
  size?: 'md' | 'sm'; // 'md' = Padrão (row), 'sm' = Small Padrão (column)
}

export const BotaoFantasma: React.FC<BotaoFantasmaProps> = ({
  children,
  icone,
  size = 'md',
  className = '',
  ...props
}) => {
  const isSmall = size === 'sm';

  return (
    <button
      className={`
        inline-flex items-center justify-center bg-white text-neutral-text
        hover:bg-neutral-divisor focus:outline-none focus:ring-2 focus:ring-color-focus
        active:bg-neutral-details disabled:opacity-50 disabled:cursor-not-allowed
        rounded-xs transition-colors duration-200
        ${isSmall 
          ? 'flex-col gap-xxs p-xs font-inter text-body-xs font-normal' 
          : 'flex-row gap-xs px-md py-[12px] font-inter text-body-md font-medium'
        }
        ${className}
      `}
      {...props}
    >
      {icone && <span className={`material-icons ${isSmall ? 'text-body-lg' : 'text-body-md'}`}>{icone}</span>}
      <span>{children}</span>
    </button>
  );
};
