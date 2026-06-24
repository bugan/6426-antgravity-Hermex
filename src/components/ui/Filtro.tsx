import React from 'react';

interface FiltroProps {
  label: string;
  active?: boolean;
  onClick?: () => void;
}

export const Filtro: React.FC<FiltroProps> = ({
  label,
  active = false,
  onClick,
}) => {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`
        w-[219px] h-[43px] flex items-center justify-center border rounded-xs font-inter text-body-md transition-all duration-200 select-none cursor-pointer
        ${active
          ? 'bg-secondary text-white border-secondary font-semibold shadow-elevation-1'
          : 'bg-white text-neutral-text border-neutral-details hover:border-primary-light hover:text-primary-dark'
        }
        focus:outline-none focus:ring-2 focus:ring-color-focus
      `}
    >
      <span>{label}</span>
    </button>
  );
};
