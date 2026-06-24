import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { CampoDeBusca } from '../CampoDeBusca';
import { BotaoFantasma } from '../ui/BotaoFantasma';
import logoPart1 from '../../assets/logo-part1.svg';
import logoPart2 from '../../assets/logo-part2.svg';

export interface HeaderProps {
  propriedade1?:
    | "1920 Deslogado"
    | "1920 Logado"
    | "768 Deslogado"
    | "768 Logado"
    | "360 Deslogado"
    | "360 Logado";
}

export const Header: React.FC<HeaderProps> = ({ propriedade1 }) => {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  // Determine forced viewport settings based on propriedade1
  const isForcedDesktop = propriedade1?.startsWith("1920") ?? false;
  const isForcedTablet = propriedade1?.startsWith("768") ?? false;
  const isForcedMobile = propriedade1?.startsWith("360") ?? false;
  
  const isForcedLogged = propriedade1?.endsWith("Logado") ?? false;
  const isForcedNotLogged = propriedade1?.endsWith("Deslogado") ?? false;

  const isLoggedIn = isForcedLogged ? true : isForcedNotLogged ? false : !!user;

  // Layout styling
  const headerContainerClasses = isForcedDesktop
    ? "flex flex-row items-center justify-between gap-md px-[360px] py-md w-full mx-auto"
    : isForcedTablet
    ? "flex flex-row items-center justify-between gap-md px-[60px] py-md w-full mx-auto"
    : isForcedMobile
    ? "flex flex-col gap-md px-[16px] py-md w-full mx-auto"
    : "w-full mx-auto xl:px-[360px] md:px-[60px] px-md py-md md:py-lg flex flex-col md:flex-row md:items-center md:justify-between gap-md";

  const logoClasses = isForcedDesktop
    ? "w-[180px] h-[60px]"
    : isForcedTablet || isForcedMobile
    ? "w-[120px] h-[40px]"
    : "w-[120px] h-[40px] lg:w-[180px] lg:h-[60px]";

  return (
    <header className="w-full bg-white border-b border-neutral-divisor">
      <div className={headerContainerClasses}>
        {/* Logotipo */}
        <div className="flex items-center justify-between w-full md:w-auto">
          <Link
            to="/"
            className={`flex items-center justify-center select-none relative overflow-hidden ${logoClasses}`}
          >
            <div className="relative w-full h-full flex-shrink-0">
              <div className="absolute inset-[9.94%_7.95%_41.59%_7.95%]">
                <img
                  src={logoPart1}
                  alt="Hermex"
                  className="w-full h-full object-contain"
                />
              </div>
              <div className="absolute inset-[65.71%_8.64%_16.45%_48.32%]">
                <img
                  src={logoPart2}
                  alt=""
                  className="w-full h-full object-contain"
                />
              </div>
            </div>
          </Link>
          
          {/* Mobile Auth actions (Visible only on mobile layout) */}
          <div className={`flex items-center gap-xs ${isForcedMobile ? 'flex' : isForcedDesktop || isForcedTablet ? 'hidden' : 'md:hidden'}`}>
            {isLoggedIn ? (
              <>
                <button
                  onClick={() => navigate('/perfil')}
                  className="p-xxs hover:text-primary transition-colors focus:outline-none text-neutral-text"
                  aria-label="Perfil"
                >
                  <span className="material-icons text-heading-xs">account_circle</span>
                </button>
                <button
                  onClick={handleSignOut}
                  className="p-xxs hover:text-primary transition-colors focus:outline-none text-neutral-text"
                  aria-label="Sair"
                >
                  <span className="material-icons text-heading-xs">logout</span>
                </button>
              </>
            ) : (
              <button
                onClick={() => navigate('/auth')}
                className="p-xxs hover:text-primary transition-colors focus:outline-none text-neutral-text"
                aria-label="Login"
              >
                <span className="material-icons text-heading-xs">login</span>
              </button>
            )}
          </div>
        </div>

        {/* Campo de Busca (Hidden on small mobile layout or rendered inline) */}
        {(!isForcedMobile) && (
          <div className={`flex-1 md:flex-initial flex justify-center md:justify-end ${isForcedDesktop || isForcedTablet ? 'flex' : ''}`}>
            <CampoDeBusca />
          </div>
        )}
        
        {isForcedMobile && (
          <div className="w-full flex justify-center">
            <CampoDeBusca />
          </div>
        )}

        {/* Desktop / Tablet Auth Buttons */}
        <div className={`items-center gap-sm ${isForcedDesktop || isForcedTablet ? 'flex' : isForcedMobile ? 'hidden' : 'hidden md:flex'}`}>
          {isLoggedIn ? (
            <>
              {/* Desktop view (lg and up) */}
              <div className={`items-center gap-sm ${isForcedDesktop ? 'flex' : isForcedTablet ? 'hidden' : 'hidden lg:flex'}`}>
                <Link to="/perfil/reservas" className="flex items-center gap-xxs text-neutral-text hover:text-primary transition-colors font-inter text-body-md mr-xs">
                  <span className="material-icons text-body-lg">bookmark_border</span>
                  <span>Reservas</span>
                </Link>
                <Link to="/perfil" className="flex items-center gap-xxs text-neutral-text hover:text-primary transition-colors font-inter text-body-md mr-xs">
                  <span className="material-icons text-body-lg">account_circle</span>
                  <span>Meu Perfil</span>
                </Link>
                <BotaoFantasma onClick={handleSignOut} icone="logout">
                  Sair
                </BotaoFantasma>
              </div>

              {/* Tablet view (md but not lg) */}
              <div className={`items-center gap-sm ${isForcedTablet ? 'flex' : isForcedDesktop ? 'hidden' : 'hidden md:flex lg:hidden'}`}>
                <button
                  onClick={() => navigate('/perfil')}
                  className="p-xxs hover:text-primary transition-colors focus:outline-none text-neutral-text"
                  aria-label="Perfil"
                >
                  <span className="material-icons text-heading-xs">account_circle</span>
                </button>
                <button
                  onClick={handleSignOut}
                  className="p-xxs hover:text-primary transition-colors focus:outline-none text-neutral-text"
                  aria-label="Sair"
                >
                  <span className="material-icons text-heading-xs">logout</span>
                </button>
              </div>
            </>
          ) : (
            <>
              {/* Desktop version (lg and up) */}
              <div className={`items-center gap-sm ${isForcedDesktop ? 'flex' : isForcedTablet ? 'hidden' : 'hidden lg:flex'}`}>
                <BotaoFantasma onClick={() => navigate('/auth')} icone="account_circle">
                  Cadastro
                </BotaoFantasma>
                <BotaoFantasma onClick={() => navigate('/auth')} icone="login">
                  Login
                </BotaoFantasma>
              </div>

              {/* Tablet version (md but not lg) */}
              <div className={`items-center gap-sm ${isForcedTablet ? 'flex' : isForcedDesktop ? 'hidden' : 'hidden md:flex lg:hidden'}`}>
                <button
                  onClick={() => navigate('/auth')}
                  className="p-xxs hover:text-primary transition-colors focus:outline-none text-neutral-text flex items-center gap-xxs"
                  aria-label="Cadastro"
                >
                  <span className="material-icons text-heading-xs">account_circle</span>
                </button>
                <button
                  onClick={() => navigate('/auth')}
                  className="p-xxs hover:text-primary transition-colors focus:outline-none text-neutral-text flex items-center gap-xxs"
                  aria-label="Login"
                >
                  <span className="material-icons text-heading-xs">login</span>
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
};
