import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { CampoDeTexto } from '../components/ui/CampoDeTexto';
import { CampoDeSenha } from '../components/ui/CampoDeSenha';
import { BotaoPrimario } from '../components/ui/BotaoPrimario';
import { supabase } from '../lib/supabase';

export const AuthPage: React.FC = () => {
  const { user, signIn, signUp, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const from = (location.state as any)?.from?.pathname || '/';

  // If already authenticated, redirect immediately
  useEffect(() => {
    if (user && !authLoading) {
      navigate(from, { replace: true });
    }
  }, [user, authLoading, navigate, from]);

  const [activeTab, setActiveTab] = useState<'login' | 'register'>('login');
  
  // Login form states
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loginLoading, setLoginLoading] = useState(false);

  // Register form states
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirmPassword, setRegConfirmPassword] = useState('');
  const [regError, setRegError] = useState<string | null>(null);
  const [regSuccess, setRegSuccess] = useState(false);
  const [regLoading, setRegLoading] = useState(false);

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    setLoginLoading(true);

    try {
      const { error } = await signIn(loginEmail, loginPassword);
      if (error) {
        setLoginError(error.message || 'Falha ao realizar login. Verifique suas credenciais.');
      } else {
        navigate(from, { replace: true });
      }
    } catch (err: any) {
      setLoginError(err.message || 'Ocorreu um erro inesperado.');
    } finally {
      setLoginLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setLoginError(null);
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: window.location.origin + from,
        }
      });
      if (error) {
        setLoginError(error.message);
      }
    } catch (err: any) {
      setLoginError(err.message || 'Erro ao conectar ao Google.');
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setRegError(null);

    // Basic password matching validation
    if (regPassword !== regConfirmPassword) {
      setRegError('As senhas digitadas não são iguais.');
      return;
    }

    if (regPassword.length < 6) {
      setRegError('A senha deve conter pelo menos 6 caracteres.');
      return;
    }

    setRegLoading(true);

    try {
      const { error } = await signUp(regEmail, regPassword);
      if (error) {
        setRegError(error.message || 'Falha ao criar conta. Tente novamente.');
      } else {
        setRegSuccess(true);
      }
    } catch (err: any) {
      setRegError(err.message || 'Ocorreu um erro inesperado.');
    } finally {
      setRegLoading(false);
    }
  };

  if (authLoading) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-neutral-background">
        <span className="material-icons animate-spin text-primary text-5xl">sync</span>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-neutral-background px-md py-lg">
      <div className="w-full max-w-[384px] bg-white border border-neutral-details rounded-modal shadow-elevation-3 p-md flex flex-col gap-md">
        
        {/* Logo Header */}
        <div className="flex flex-col items-center justify-center gap-xxs">
          <span
            onClick={() => navigate('/')}
            className="font-exo font-bold text-heading-md text-neutral-black tracking-tight flex items-center gap-xxs cursor-pointer select-none"
          >
            <span className="text-primary text-heading-md">H</span>ERMEX
          </span>
          <p className="font-inter text-body-sm text-neutral-text">
            Sua jornada começa aqui
          </p>
        </div>

        {regSuccess ? (
          /* Registration Success Screen */
          <div className="flex flex-col items-center justify-center text-center gap-md py-md">
            <span className="material-icons text-feedback-positive text-[64px] select-none animate-bounce">
              check_circle
            </span>
            <div className="flex flex-col gap-xxs">
              <h2 className="font-exo text-heading-xs text-neutral-black">Conta Criada!</h2>
              <p className="font-inter text-body-md text-neutral-text">
                Enviamos um e-mail de confirmação para <strong>{regEmail}</strong>. Por favor, verifique sua caixa de entrada antes de entrar.
              </p>
            </div>
            <BotaoPrimario
              onClick={() => {
                setRegSuccess(false);
                setActiveTab('login');
                setLoginEmail(regEmail);
                setRegEmail('');
                setRegPassword('');
                setRegConfirmPassword('');
              }}
              className="w-full"
            >
              Ir para o Login
            </BotaoPrimario>
          </div>
        ) : (
          /* Tabs and Form Inputs */
          <>
            {/* Tab switchers */}
            <div className="flex border-b border-neutral-divisor">
              <button
                type="button"
                onClick={() => {
                  setActiveTab('login');
                  setLoginError(null);
                }}
                className={`flex-1 pb-xs font-exo text-body-md font-bold transition-all border-b-2 ${
                  activeTab === 'login'
                    ? 'border-primary text-primary'
                    : 'border-transparent text-neutral-text hover:text-neutral-black'
                }`}
              >
                Entrar
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveTab('register');
                  setRegError(null);
                }}
                className={`flex-1 pb-xs font-exo text-body-md font-bold transition-all border-b-2 ${
                  activeTab === 'register'
                    ? 'border-primary text-primary'
                    : 'border-transparent text-neutral-text hover:text-neutral-black'
                }`}
              >
                Criar conta
              </button>
            </div>

            {/* Login Tab Content */}
            {activeTab === 'login' && (
              <form onSubmit={handleLoginSubmit} className="flex flex-col gap-md text-left">
                {loginError && (
                  <div className="bg-feedback-negative/10 border border-feedback-negative text-feedback-negative rounded-xs p-xs font-inter text-body-xs">
                    {loginError}
                  </div>
                )}
                
                <CampoDeTexto
                  label="E-mail"
                  type="email"
                  placeholder="exemplo@email.com"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  required
                />
                
                <CampoDeSenha
                  label="Senha"
                  placeholder="Digite sua senha"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  required
                />

                <BotaoPrimario
                  type="submit"
                  loading={loginLoading}
                  className="w-full mt-xs"
                >
                  Entrar
                </BotaoPrimario>

                <div className="flex items-center justify-center my-xxs gap-xs">
                  <div className="flex-1 h-[1px] bg-neutral-divisor"></div>
                  <span className="font-inter text-body-xs text-neutral-text font-medium select-none uppercase">ou</span>
                  <div className="flex-1 h-[1px] bg-neutral-divisor"></div>
                </div>

                <button
                  type="button"
                  onClick={handleGoogleSignIn}
                  className="w-full py-[12px] border border-neutral-details rounded-xs flex items-center justify-center gap-xs hover:bg-neutral-background transition-colors font-inter text-body-md text-neutral-text focus:outline-none focus:ring-2 focus:ring-color-focus"
                >
                  <svg className="w-5 h-5" viewBox="0 0 24 24">
                    <path
                      fill="#EA4335"
                      d="M5.26620003,9.76451754 C6.19878753,6.93874386 8.85764065,4.90909091 12,4.90909091 C13.69095,4.90909091 15.21816,5.50909091 16.4181825,6.5 L19.90909,3.00909091 C17.7818175,1.14545455 15.02727,0 12,0 C7.37953284,0 3.37688225,2.73087265 1.5,6.73379997 L5.26620003,9.76451754 Z"
                    />
                    <path
                      fill="#4285F4"
                      d="M24,12.2727273 C24,11.3727273 23.9181825,10.5545455 23.7727275,9.76363636 L12,9.76363636 L12,14.4545455 L18.7363638,14.4545455 C18.445455,16.0272727 17.554545,17.3636364 16.2181825,18.2545455 L19.9840825,21.1762001 C22.1866325,19.1438908 24,16.1363636 24,12.2727273 Z"
                    />
                    <path
                      fill="#34A853"
                      d="M16.2181825,18.2545455 C15.01818,19.0545455 13.5818175,19.5454545 12,19.5454545 C8.85764065,19.5454545 6.19878753,17.5158016 5.26620003,14.6900279 L1.5,17.7207455 C3.37688225,21.7237273 7.37953284,24.4545455 12,24.4545455 C15.02727,24.4545455 17.7818175,23.4545455 19.90909,21.7363636 L16.2181825,18.2545455 Z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.26620003,14.6900279 C5.02078753,13.9545455 4.8818175,13.1727273 4.8818175,12.3636364 C4.8818175,11.5545455 5.02078753,10.7727273 5.26620003,10.0363636 L1.5,7.00564603 C0.5407875,9.01181818 0,11.2363636 0,13.5909091 C0,15.9454545 0.5407875,18.17 1.5,20.1763636 L5.26620003,14.6900279 Z"
                    />
                  </svg>
                  <span>Entrar com Google</span>
                </button>
              </form>
            )}

            {/* Register Tab Content */}
            {activeTab === 'register' && (
              <form onSubmit={handleRegisterSubmit} className="flex flex-col gap-md text-left">
                {regError && (
                  <div className="bg-feedback-negative/10 border border-feedback-negative text-feedback-negative rounded-xs p-xs font-inter text-body-xs">
                    {regError}
                  </div>
                )}
                
                <CampoDeTexto
                  label="E-mail"
                  type="email"
                  placeholder="exemplo@email.com"
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  required
                />
                
                <CampoDeSenha
                  label="Senha"
                  placeholder="Min. 6 caracteres"
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                  required
                />

                <CampoDeSenha
                  label="Confirmar Senha"
                  placeholder="Repita sua senha"
                  value={regConfirmPassword}
                  onChange={(e) => setRegConfirmPassword(e.target.value)}
                  required
                />

                <BotaoPrimario
                  type="submit"
                  loading={regLoading}
                  className="w-full mt-xs"
                >
                  Criar conta
                </BotaoPrimario>
              </form>
            )}
          </>
        )}
      </div>
    </div>
  );
};
