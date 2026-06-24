import React from 'react';

interface CategoryIconProps {
  icon: string;
  label: string;
  active?: boolean;
  onClick?: () => void;
}

export const CategoryIcon: React.FC<CategoryIconProps> = ({
  icon,
  label,
  active = false,
  onClick,
}) => {
  const isClickable = !!onClick;

  return (
    <button
      type="button"
      disabled={!isClickable}
      onClick={onClick}
      className={`
        w-[116px] h-[88px] flex flex-col items-center justify-center gap-xxs
        bg-white border rounded-xs transition-all duration-200 select-none
        ${isClickable 
          ? 'cursor-pointer hover:border-primary-light hover:shadow-elevation-1' 
          : 'cursor-default'
        }
        ${active 
          ? 'border-primary bg-primary-light/30 text-primary-dark font-medium' 
          : 'border-neutral-details text-neutral-text'
        }
      `}
    >
      <span className={`material-icons text-heading-xs ${active ? 'text-primary' : 'text-neutral-text'}`}>
        {icon}
      </span>
      <span className="font-inter text-body-xs text-center line-clamp-2 px-xxs leading-tight">
        {label}
      </span>
    </button>
  );
};
