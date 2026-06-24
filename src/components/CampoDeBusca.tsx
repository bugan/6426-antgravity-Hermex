import React from 'react';

interface CampoDeBuscaProps {
  value?: string;
  onChange?: (val: string) => void;
}

export const CampoDeBusca: React.FC<CampoDeBuscaProps> = ({ value = '', onChange }) => {
  return (
    <div className="relative w-[213px]">
      <span className="material-icons absolute left-[12px] top-1/2 -translate-y-1/2 text-neutral-text text-body-md select-none">
        search
      </span>
      <input
        type="text"
        placeholder="O que você procura?"
        value={value}
        onChange={(e) => onChange && onChange(e.target.value)}
        className="w-full pl-lg pr-sm py-xs border border-neutral-details rounded-xs font-inter text-body-sm text-neutral-text focus:outline-none focus:ring-2 focus:ring-primary bg-white"
      />
    </div>
  );
};
