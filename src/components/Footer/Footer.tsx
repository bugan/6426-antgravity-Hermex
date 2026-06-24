import React from 'react';
import { Link } from 'react-router-dom';

export const Footer: React.FC = () => {
  return (
    <footer className="w-full bg-secondary text-white">
      <div className="w-full mx-auto xl:px-[360px] md:px-[60px] px-md py-lg flex flex-col md:flex-row md:items-center md:justify-between gap-lg">
        {/* Left Side: Brand and Description */}
        <div className="flex flex-col gap-xxs items-start text-left">
          <Link to="/" className="font-exo font-bold text-heading-xs text-white tracking-tight flex items-center gap-xxs select-none">
            <span className="text-primary text-heading-sm">H</span>ERMEX
          </Link>
          <p className="font-inter text-body-sm text-neutral-divisor max-w-[280px]">
            Aluguel de veículos simplificado. Vá mais longe com segurança, economia e agilidade.
          </p>
        </div>

        {/* Right Side: Links & Contact */}
        <div className="flex flex-col sm:flex-row gap-lg text-left">
          <div className="flex flex-col gap-xs">
            <span className="font-exo text-body-md font-bold text-primary">Empresa</span>
            <Link to="#" className="font-inter text-body-sm text-neutral-divisor hover:text-primary transition-colors">Sobre Nós</Link>
            <Link to="#" className="font-inter text-body-sm text-neutral-divisor hover:text-primary transition-colors">Carreiras</Link>
            <Link to="#" className="font-inter text-body-sm text-neutral-divisor hover:text-primary transition-colors">Imprensa</Link>
          </div>
          <div className="flex flex-col gap-xs">
            <span className="font-exo text-body-md font-bold text-primary">Termos e Ajuda</span>
            <Link to="#" className="font-inter text-body-sm text-neutral-divisor hover:text-primary transition-colors">Contrato de Locação</Link>
            <Link to="#" className="font-inter text-body-sm text-neutral-divisor hover:text-primary transition-colors">Políticas de Privacidade</Link>
            <Link to="#" className="font-inter text-body-sm text-neutral-divisor hover:text-primary transition-colors">FAQ</Link>
          </div>
          <div className="flex flex-col gap-xs">
            <span className="font-exo text-body-md font-bold text-primary">Contato</span>
            <span className="font-inter text-body-sm text-neutral-divisor">0800 555 4321</span>
            <span className="font-inter text-body-sm text-neutral-divisor">contato@hermex.com</span>
          </div>
        </div>
      </div>
      
      {/* Copyright Divider */}
      <div className="w-full border-t border-secondary-light xl:px-[360px] md:px-[60px] px-md py-sm text-center md:text-left">
        <p className="font-inter text-body-xs text-neutral-divisor">
          &copy; {new Date().getFullYear()} Hermex Brasil S.A. Todos os direitos reservados. CNPJ 12.345.678/0001-99
        </p>
      </div>
    </footer>
  );
};
