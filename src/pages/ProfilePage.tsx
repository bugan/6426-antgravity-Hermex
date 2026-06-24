import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Header } from '../components/Header/Header';
import { Breadcrumbs } from '../components/ui/Breadcrumbs';
import { CampoDeTexto } from '../components/ui/CampoDeTexto';
import { BotaoPrimario } from '../components/ui/BotaoPrimario';
import { Footer } from '../components/Footer/Footer';
import { useAuth } from '../hooks/useAuth';
import { fetchCliente, upsertCliente } from '../services/clientes';

export const ProfilePage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [nome, setNome] = useState('');
  const [cpf, setCpf] = useState('');
  const [telefone, setTelefone] = useState('');
  const [cnhNumero, setCnhNumero] = useState('');
  const [cnhValidade, setCnhValidade] = useState('');

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  // Form input masks
  const formatCPF = (val: string) => {
    const clean = val.replace(/\D/g, '');
    return clean
      .replace(/(\d{3})(\d)/, '$1.$2')
      .replace(/(\d{3})(\d)/, '$1.$2')
      .replace(/(\d{3})(\d{1,2})$/, '$1-$2')
      .substring(0, 14);
  };

  const formatTelefone = (val: string) => {
    const clean = val.replace(/\D/g, '');
    if (clean.length <= 10) {
      return clean
        .replace(/(\d{2})(\d)/, '($1) $2')
        .replace(/(\d{4})(\d{4})$/, '$1-$2')
        .substring(0, 14);
    }
    return clean
      .replace(/(\d{2})(\d)/, '($1) $2')
      .replace(/(\d{5})(\d{4})$/, '$1-$2')
      .substring(0, 15);
  };

  useEffect(() => {
    if (!user) return;

    const loadProfile = async () => {
      try {
        const profile = await fetchCliente(user.id);
        if (profile) {
          setNome(profile.nome || '');
          setCpf(profile.cpf ? formatCPF(profile.cpf) : '');
          setTelefone(profile.telefone ? formatTelefone(profile.telefone) : '');
          setCnhNumero(profile.cnh_numero || '');
          setCnhValidade(profile.cnh_validade || '');
        }
      } catch (err: any) {
        setMessage({ text: 'Erro ao carregar dados do perfil.', type: 'error' });
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, [user]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setSaving(true);
    setMessage(null);

    const cleanCpf = cpf.replace(/\D/g, '');
    const cleanTelefone = telefone.replace(/\D/g, '');

    try {
      await upsertCliente({
        id: user.id,
        nome: nome || null,
        cpf: cleanCpf || null,
        telefone: cleanTelefone || null,
        cnh_numero: cnhNumero || null,
        cnh_validade: cnhValidade || null,
      });
      setMessage({ text: 'Perfil atualizado com sucesso!', type: 'success' });
    } catch (err: any) {
      setMessage({ text: err.message || 'Erro ao salvar perfil.', type: 'error' });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col min-h-screen bg-neutral-background">
        <Header />
        <div className="flex-1 flex items-center justify-center">
          <span className="material-icons animate-spin text-primary text-5xl">sync</span>
        </div>
        <Footer />
      </div>
    );
  }

  const breadcrumbItems = [
    { label: 'Início', to: '/' },
    { label: 'Meu Perfil' }
  ];

  return (
    <div className="flex flex-col min-h-screen bg-neutral-background">
      <Header />

      <main className="flex-1 max-w-[1480px] w-full mx-auto px-md md:px-lg py-lg flex flex-col gap-md">
        {/* Breadcrumbs */}
        <Breadcrumbs items={breadcrumbItems} />

        <div className="flex flex-col lg:flex-row gap-lg items-start text-left">
          {/* Main profile form */}
          <form
            onSubmit={handleSave}
            className="w-full lg:flex-1 bg-white border border-neutral-details rounded-modal shadow-elevation-1 p-md flex flex-col gap-lg"
          >
            <div className="border-b border-neutral-divisor pb-xs">
              <h1 className="font-exo text-heading-xs text-neutral-black tracking-tight font-bold">
                Meus Dados Pessoais
              </h1>
              <p className="font-inter text-body-sm text-neutral-text">
                Mantenha suas informações pessoais e de habilitação atualizadas para locar veículos.
              </p>
            </div>

            {message && (
              <div className={`p-xs font-inter text-body-xs rounded-xs border ${
                message.type === 'success'
                  ? 'bg-feedback-positive/10 border-feedback-positive text-feedback-positive/90 font-medium'
                  : 'bg-feedback-negative/10 border-feedback-negative text-feedback-negative'
              }`}>
                {message.text}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-sm">
              <CampoDeTexto
                label="Nome Completo"
                placeholder="Ex: João da Silva"
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                required
              />
              <CampoDeTexto
                label="E-mail (Login)"
                type="email"
                value={user?.email || ''}
                disabled
                className="opacity-75 cursor-not-allowed"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-sm">
              <CampoDeTexto
                label="CPF"
                placeholder="000.000.000-00"
                value={cpf}
                onChange={(e) => setCpf(formatCPF(e.target.value))}
                required
              />
              <CampoDeTexto
                label="Telefone Celular"
                placeholder="(00) 90000-0000"
                value={telefone}
                onChange={(e) => setTelefone(formatTelefone(e.target.value))}
                required
              />
            </div>

            {/* CNH info */}
            <div className="flex flex-col gap-sm border-t border-neutral-divisor pt-md mt-xxs">
              <h3 className="font-exo text-body-md font-bold text-secondary">
                Habilitação (CNH)
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-sm">
                <CampoDeTexto
                  label="Número da CNH"
                  placeholder="Apenas números"
                  value={cnhNumero}
                  onChange={(e) => setCnhNumero(e.target.value.replace(/\D/g, '').substring(0, 11))}
                  required
                />
                <CampoDeTexto
                  label="Data de Validade CNH"
                  type="date"
                  value={cnhValidade}
                  onChange={(e) => setCnhValidade(e.target.value)}
                  required
                />
              </div>
            </div>

            <BotaoPrimario
              type="submit"
              loading={saving}
              className="w-full sm:w-auto sm:self-start px-lg"
            >
              Salvar Alterações
            </BotaoPrimario>
          </form>

          {/* Quick Access Card */}
          <div className="w-full lg:w-[380px] bg-white border border-neutral-details rounded-modal shadow-elevation-1 p-md flex flex-col gap-md text-left">
            <h3 className="font-exo text-body-md font-bold text-secondary flex items-center gap-xxs">
              <span className="material-icons text-primary text-body-lg">bookmark</span>
              <span>Acesso Rápido</span>
            </h3>
            <p className="font-inter text-body-sm text-neutral-text">
              Consulte o andamento e o histórico de suas reservas de veículos feitas na plataforma.
            </p>
            <button
              onClick={() => navigate('/perfil/reservas')}
              className="w-full py-xs px-md border border-secondary hover:bg-secondary hover:text-white rounded-xs font-inter text-body-md text-secondary transition-all flex items-center justify-center gap-xxs"
            >
              <span className="material-icons text-body-md">bookmark_border</span>
              <span>Ver Minhas Reservas</span>
            </button>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};
