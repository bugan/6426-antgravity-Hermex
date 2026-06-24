import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { Header } from '../components/Header/Header';
import { Breadcrumbs } from '../components/ui/Breadcrumbs';
import { CategoryIcon } from '../components/CategoryIcon/CategoryIcon';
import { ProtectionCard } from '../components/ProtectionCard/ProtectionCard';
import { ReservationForm } from '../components/ReservationForm';
import { ReservationFeedback } from '../components/ReservationFeedback';
import { Footer } from '../components/Footer/Footer';
import { fetchVeiculoById } from '../services/veiculos';
import { fetchPlanosProtecao } from '../services/protecao';
import { useReserveCar } from '../hooks/useReserveCar';
import { useAuth } from '../hooks/useAuth';
import type { Veiculo } from '../types/veiculo';
import type { PlanoProtecao } from '../types/protecao';

export const CarDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();

  const [veiculo, setVeiculo] = useState<Veiculo | null>(null);
  const [planos, setPlanos] = useState<PlanoProtecao[]>([]);
  const [selectedProtection, setSelectedProtection] = useState<PlanoProtecao | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [activeImageIndex, setActiveImageIndex] = useState(0);

  const { reserve, status, error: reserveError, result } = useReserveCar();

  useEffect(() => {
    if (!id) return;

    const loadData = async () => {
      try {
        setLoading(true);
        setError(null);

        const veiculoData = await fetchVeiculoById(id);
        setVeiculo(veiculoData);

        const planosData = await fetchPlanosProtecao();
        setPlanos(planosData);
        // Default select basic protection tier
        const basicPlano = planosData.find((p) => p.nome === 'Básica') || planosData[0] || null;
        setSelectedProtection(basicPlano);
      } catch (err: any) {
        setError(err.message || 'Erro ao carregar os detalhes do veículo');
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [id]);

  // Handle successful reservation redirect
  useEffect(() => {
    if (status === 'success' && result?.job_id) {
      navigate('/perfil/reservas', {
        state: { pendingJobId: result.job_id },
        replace: true,
      });
    }
  }, [status, result, navigate]);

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

  if (error || !veiculo) {
    return (
      <div className="flex flex-col min-h-screen bg-neutral-background">
        <Header />
        <main className="flex-1 max-w-[1480px] w-full mx-auto px-md py-lg text-center">
          <div className="bg-feedback-negative/10 border border-feedback-negative rounded-xs p-md text-feedback-negative font-medium">
            {error || 'Veículo não encontrado'}
          </div>
          <button
            onClick={() => navigate('/carros')}
            className="mt-md px-md py-xs bg-primary hover:bg-primary-dark text-white rounded-xs transition-colors"
          >
            Voltar ao Catálogo
          </button>
        </main>
        <Footer />
      </div>
    );
  }

  const handleBookingSubmit = async (formValues: any) => {
    if (!user) {
      // User is not authenticated, redirect to /auth
      navigate('/auth', { state: { from: location } });
      return;
    }

    const startISO = new Date(`${formValues.pickupDate}T${formValues.pickupTime}:00`).toISOString();
    const endISO = new Date(`${formValues.returnDate}T${formValues.returnTime}:00`).toISOString();

    await reserve({
      veiculo_id: veiculo.id,
      start_at: startISO,
      end_at: endISO,
      // Pass optional params if present or mock for testing
      filial_retirada_id: veiculo.marca_id, // fallback mock
      filial_devolucao_id: veiculo.marca_id,
      observacoes: `Proteção escolhida: ${selectedProtection?.nome || 'Nenhuma'}`,
    });
  };

  const imagens = veiculo.imagens_veiculo && veiculo.imagens_veiculo.length > 0
    ? [...veiculo.imagens_veiculo].sort((a, b) => a.ordem - b.ordem)
    : [{ url: 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=600&q=80', ordem: 1 }];

  const nextImage = () => {
    setActiveImageIndex((prev) => (prev + 1) % imagens.length);
  };

  const prevImage = () => {
    setActiveImageIndex((prev) => (prev - 1 + imagens.length) % imagens.length);
  };

  const formatPreco = (preco: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(preco);
  };

  const breadcrumbItems = [
    { label: 'Início', to: '/' },
    { label: 'Catálogo', to: '/carros' },
    { label: veiculo.modelo },
  ];

  // Features list
  const features = [
    { icon: 'ac_unit', label: 'Ar-condicionado', active: veiculo.ar_condicionado },
    { icon: 'lock', label: 'Trava elétrica', active: veiculo.trava_eletrica },
    { icon: 'do_not_disturb', label: 'Freios ABS', active: veiculo.freio_abs },
    { icon: 'navigation', label: 'Dir. Hidráulica', active: veiculo.direcao_hidraulica },
    { icon: 'settings', label: veiculo.transmissao === 'automatico' ? 'Automático' : 'Manual', active: true },
    { icon: 'bolt', label: veiculo.eletrico ? 'Motor Elétrico' : 'Combustão', active: veiculo.eletrico },
    { icon: 'group', label: `${veiculo.capacidade_passageiros} passageiros`, active: true },
    { icon: 'luggage', label: `${veiculo.capacidade_malas} malas`, active: true },
  ];

  return (
    <div className="flex flex-col min-h-screen bg-neutral-background">
      <Header />

      <main className="flex-1 max-w-[1480px] w-full mx-auto px-md md:px-lg py-lg flex flex-col gap-md">
        {/* Breadcrumbs */}
        <Breadcrumbs items={breadcrumbItems} />

        {/* 2-Column Responsive Layout */}
        <div className="flex flex-col lg:flex-row gap-lg items-start">
          
          {/* Left Column: Details, Slider, Protections */}
          <div className="w-full lg:flex-1 flex flex-col gap-lg text-left">
            
            {/* Image Gallery */}
            <div className="relative w-full h-[240px] sm:h-[409px] bg-[#E7E7E7] rounded-modal overflow-hidden shadow-elevation-1 group select-none">
              <img
                src={imagens[activeImageIndex].url}
                alt={`${veiculo.modelo} - Slide ${activeImageIndex + 1}`}
                className="w-full h-full object-cover transition-transform duration-300"
              />

              {/* Slider Arrows */}
              {imagens.length > 1 && (
                <>
                  <button
                    onClick={prevImage}
                    className="absolute left-md top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white text-neutral-black w-10 h-10 rounded-full flex items-center justify-center transition-colors focus:outline-none focus:ring-2 focus:ring-primary shadow-elevation-2"
                    aria-label="Imagem anterior"
                  >
                    <span className="material-icons select-none">chevron_left</span>
                  </button>
                  <button
                    onClick={nextImage}
                    className="absolute right-md top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white text-neutral-black w-10 h-10 rounded-full flex items-center justify-center transition-colors focus:outline-none focus:ring-2 focus:ring-primary shadow-elevation-2"
                    aria-label="Próxima imagem"
                  >
                    <span className="material-icons select-none">chevron_right</span>
                  </button>
                </>
              )}

              {/* Dot Indicators */}
              {imagens.length > 1 && (
                <div className="absolute bottom-md left-1/2 -translate-x-1/2 flex gap-xxs">
                  {imagens.map((_, idx) => (
                    <button
                      key={idx}
                      onClick={() => setActiveImageIndex(idx)}
                      className={`w-3 h-3 rounded-full transition-all ${idx === activeImageIndex ? 'bg-primary w-5' : 'bg-white/60'}`}
                      aria-label={`Ir para imagem ${idx + 1}`}
                    />
                  ))}
                </div>
              )}
            </div>

            {/* Title Block & Pricing */}
            <div className="flex flex-col sm:flex-row sm:items-end justify-between border-b border-neutral-divisor pb-md gap-md">
              <div>
                <h1 className="font-exo text-heading-md text-neutral-black leading-none tracking-tight">
                  {veiculo.modelo}
                </h1>
                <p className="font-inter text-body-lg text-neutral-text opacity-90 mt-xxs">
                  {veiculo.marcas?.nome} {veiculo.ano && `· ${veiculo.ano}`} · Categoria {veiculo.categoria}
                </p>
              </div>
              <div className="flex items-baseline gap-xxs">
                <span className="font-exo text-heading-sm text-primary font-bold">
                  {formatPreco(Number(veiculo.preco_por_dia))}
                </span>
                <span className="font-inter text-body-lg text-neutral-text">
                  /diária
                </span>
              </div>
            </div>

            {/* Features Categories Grid */}
            <div className="flex flex-col gap-xs">
              <h2 className="font-exo text-heading-xs text-neutral-black font-bold">
                Especificações Técnicas
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-sm">
                {features.map((feat, idx) => (
                  <CategoryIcon
                    key={idx}
                    icon={feat.icon}
                    label={feat.label}
                    active={feat.active}
                  />
                ))}
              </div>
            </div>

            {/* Protection Tiers */}
            <div className="flex flex-col gap-xs border-t border-neutral-divisor pt-lg">
              <h2 className="font-exo text-heading-xs text-neutral-black font-bold">
                Escolha seu Plano de Proteção
              </h2>
              <div className="flex flex-col sm:flex-row gap-md flex-wrap lg:flex-nowrap">
                {planos.map((plano) => (
                  <ProtectionCard
                    key={plano.id}
                    plano={plano}
                    selected={selectedProtection?.id === plano.id}
                    onSelect={() => setSelectedProtection(plano)}
                  />
                ))}
              </div>
            </div>

          </div>

          {/* Right Column: Sticky Reservation Sidebar Form */}
          <div className="w-full lg:w-[380px] lg:sticky lg:top-md flex flex-col gap-md">
            <ReservationForm
              veiculo={veiculo}
              selectedProtection={selectedProtection}
              onSubmit={handleBookingSubmit}
              loading={status === 'submitting'}
            />
            {status === 'error' && (
              <ReservationFeedback error={reserveError} />
            )}
          </div>

        </div>
      </main>

      <Footer />
    </div>
  );
};
