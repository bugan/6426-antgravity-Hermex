import React, { useState, useEffect } from 'react';
import { useLocation, Link } from 'react-router-dom';
import { Header } from '../components/Header/Header';
import { Breadcrumbs } from '../components/ui/Breadcrumbs';
import { Footer } from '../components/Footer/Footer';
import { fetchLocacoesByCliente } from '../services/locacoes';
import { getReserveStatus } from '../services/reservations';
import { useAuth } from '../hooks/useAuth';
import type { Locacao, LocacaoStatus } from '../types/locacao';

export const MyReservationsPage: React.FC = () => {
  const { user } = useAuth();
  const location = useLocation();

  const [locacoes, setLocacoes] = useState<Locacao[]>([]);
  const [loadingList, setLoadingList] = useState(true);

  // Polling states for pending job
  const [pendingJobId, setPendingJobId] = useState<string | null>(null);
  const [pollingError, setPollingError] = useState<string | null>(null);

  useEffect(() => {
    // If router state contains a pendingJobId, capture it
    const stateJobId = (location.state as any)?.pendingJobId;
    if (stateJobId) {
      setPendingJobId(stateJobId);
      // Clean location state so refreshing doesn't trigger polling again
      window.history.replaceState({}, document.title);
    }
  }, [location]);

  const loadReservations = async () => {
    if (!user) return;
    try {
      const data = await fetchLocacoesByCliente(user.id);
      setLocacoes(data);
    } catch (err: any) {
      console.error('Erro ao carregar reservas:', err.message);
    } finally {
      setLoadingList(false);
    }
  };

  useEffect(() => {
    if (user) {
      loadReservations();
    }
  }, [user]);

  // Polling logic for pending job id
  useEffect(() => {
    if (!pendingJobId) return;

    let checkCount = 0;
    const maxChecks = 40; // 40 checks * 3s = 2 minutes

    const poll = async () => {
      try {
        const statusData = await getReserveStatus(pendingJobId);

        if (statusData.status === 'success') {
          setPendingJobId(null); // Stop polling
          loadReservations(); // Refresh list
        } else if (statusData.status === 'error') {
          setPendingJobId(null); // Stop polling
          setPollingError(statusData.error_message || 'A reserva falhou. O veículo pode já estar ocupado.');
          loadReservations();
        }
      } catch (err: any) {
        console.error('Erro ao consultar status do job:', err.message);
      }

      checkCount++;
      if (checkCount >= maxChecks) {
        setPendingJobId(null);
        setPollingError('O processamento da reserva excedeu o tempo limite. Verifique o histórico de reservas mais tarde.');
      }
    };

    poll(); // Initial check
    const interval = setInterval(poll, 3000); // Check every 3 seconds

    return () => clearInterval(interval);
  }, [pendingJobId]);

  const getStatusBadge = (status: LocacaoStatus) => {
    let classes = '';
    let label = '';

    switch (status) {
      case 'confirmada':
        classes = 'bg-feedback-positive/10 text-feedback-positive border-feedback-positive/30';
        label = 'Confirmada';
        break;
      case 'pendente':
        classes = 'bg-feedback-attention/10 text-feedback-attention border-feedback-attention/30';
        label = 'Aguardando confirmação';
        break;
      case 'em_andamento':
        classes = 'bg-secondary/10 text-secondary border-secondary/30';
        label = 'Em andamento';
        break;
      case 'concluida':
        classes = 'bg-neutral-text/10 text-neutral-text border-neutral-text/30';
        label = 'Concluída';
        break;
      case 'cancelada':
        classes = 'bg-feedback-negative/10 text-feedback-negative border-feedback-negative/30';
        label = 'Cancelada';
        break;
      default:
        classes = 'bg-neutral-details text-neutral-text';
        label = status;
    }

    return (
      <span className={`px-xs py-xxs border rounded-xs font-inter text-body-xs font-semibold select-none ${classes}`}>
        {label}
      </span>
    );
  };

  const formatPreco = (preco: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(preco);
  };

  const formatDate = (dateStr: string) => {
    const parts = dateStr.split('-');
    if (parts.length === 3) {
      return `${parts[2]}/${parts[1]}/${parts[0]}`;
    }
    return dateStr;
  };

  const breadcrumbItems = [
    { label: 'Início', to: '/' },
    { label: 'Meu Perfil', to: '/perfil' },
    { label: 'Minhas Reservas' }
  ];

  return (
    <div className="flex flex-col min-h-screen bg-neutral-background">
      <Header />

      <main className="flex-1 max-w-[1480px] w-full mx-auto px-md md:px-lg py-lg flex flex-col gap-md">
        {/* Breadcrumbs */}
        <Breadcrumbs items={breadcrumbItems} />

        <div className="text-left border-b border-neutral-divisor pb-xs">
          <h1 className="font-exo text-heading-xs text-neutral-black tracking-tight font-bold">
            Minhas Reservas
          </h1>
          <p className="font-inter text-body-sm text-neutral-text">
            Acompanhe o andamento das suas solicitações e histórico de locações.
          </p>
        </div>

        {/* Polling Card for Pending Job */}
        {pendingJobId && (
          <div className="bg-white border border-feedback-attention rounded-modal p-md shadow-elevation-2 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-md text-left transition-all">
            <div className="flex items-center gap-xs">
              <span className="material-icons text-feedback-attention text-heading-xs animate-spin select-none">
                sync
              </span>
              <div className="flex flex-col">
                <span className="font-exo text-body-md font-bold text-neutral-black">
                  Confirmando seu veículo...
                </span>
                <p className="font-inter text-body-sm text-neutral-text mt-xxs">
                  A transação de garantia está sendo executada com segurança no banco de dados. Isso deve levar alguns segundos.
                </p>
              </div>
            </div>
            <span className="font-inter text-body-xs text-neutral-text bg-neutral-divisor px-xs py-xxs rounded-xs font-semibold self-start sm:self-center">
              ID: {pendingJobId.substring(0, 8)}...
            </span>
          </div>
        )}

        {/* Polling Error Notification */}
        {pollingError && (
          <div className="bg-feedback-negative/10 border border-feedback-negative rounded-modal p-md flex items-start gap-xs text-left">
            <span className="material-icons text-feedback-negative text-heading-xs select-none">
              error
            </span>
            <div className="flex flex-col">
              <span className="font-exo text-body-md font-bold text-feedback-negative">
                Erro ao Efetivar Reserva
              </span>
              <p className="font-inter text-body-sm text-neutral-text mt-xxs">
                {pollingError}
              </p>
            </div>
          </div>
        )}

        {/* Reservations List */}
        {loadingList ? (
          <div className="flex items-center justify-center py-[60px]">
            <span className="material-icons animate-spin text-primary text-5xl">sync</span>
          </div>
        ) : locacoes.length === 0 ? (
          /* Empty State */
          <div className="bg-white border border-neutral-details rounded-modal shadow-elevation-1 p-lg text-center flex flex-col items-center gap-md py-xl">
            <span className="material-icons text-neutral-text/40 text-[64px] select-none">
              bookmark_border
            </span>
            <div>
              <h2 className="font-exo text-heading-xs text-neutral-black">Nenhuma reserva encontrada</h2>
              <p className="font-inter text-body-md text-neutral-text mt-xxs">
                Você ainda não alugou nenhum veículo conosco. Vamos planejar sua próxima viagem?
              </p>
            </div>
            <Link
              to="/carros"
              className="px-lg py-sm bg-primary hover:bg-primary-dark text-white rounded-xs font-inter text-body-md transition-colors"
            >
              Conhecer a Frota
            </Link>
          </div>
        ) : (
          /* Cards List */
          <div className="flex flex-col gap-md">
            {locacoes.map((loc) => {
              const car = loc.veiculos;
              const imgUrl = car?.imagens_veiculo?.[0]?.url || 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=400&q=80';
              
              return (
                <div
                  key={loc.id}
                  className="bg-white border border-neutral-details rounded-modal p-md shadow-elevation-1 flex flex-col md:flex-row gap-md items-start md:items-center text-left"
                >
                  {/* Image */}
                  <div className="w-[120px] h-[80px] bg-neutral-divisor rounded-xs overflow-hidden flex-shrink-0 flex items-center justify-center">
                    <img src={imgUrl} alt={car?.modelo} className="w-full h-full object-cover" />
                  </div>

                  {/* Vehicle details */}
                  <div className="flex-1 min-w-0">
                    <h3 className="font-inter text-body-lg text-neutral-black font-semibold truncate leading-tight">
                      {car?.modelo || 'Veículo'}
                    </h3>
                    <p className="font-inter text-body-sm text-neutral-text capitalize mt-xxs">
                      Categoria {car?.categoria || 'Frota'} · {car?.transmissao || 'Manual'}
                    </p>
                  </div>

                  {/* Dates */}
                  <div className="flex flex-col sm:flex-row gap-sm md:gap-lg md:px-lg border-t border-b sm:border-t-0 sm:border-b-0 border-neutral-divisor py-sm sm:py-0 w-full md:w-auto">
                    <div className="flex flex-col text-left">
                      <span className="font-inter text-body-xs text-neutral-text font-medium uppercase opacity-75">Retirada</span>
                      <span className="font-inter text-body-sm text-neutral-black font-semibold">
                        {formatDate(loc.data_retirada)} às {loc.hora_retirada.substring(0, 5)}
                      </span>
                    </div>
                    <div className="flex flex-col text-left">
                      <span className="font-inter text-body-xs text-neutral-text font-medium uppercase opacity-75">Devolução</span>
                      <span className="font-inter text-body-sm text-neutral-black font-semibold">
                        {formatDate(loc.data_devolucao)} às {loc.hora_devolucao.substring(0, 5)}
                      </span>
                    </div>
                  </div>

                  {/* Total and protection */}
                  <div className="flex flex-col text-left min-w-[150px]">
                    <span className="font-inter text-body-xs text-neutral-text font-medium uppercase opacity-75">
                      Proteção: {loc.planos_protecao?.nome || 'Nenhuma'}
                    </span>
                    <span className="font-exo text-body-lg text-primary font-bold">
                      {loc.preco_total ? formatPreco(Number(loc.preco_total)) : 'Calculando...'}
                    </span>
                  </div>

                  {/* Status */}
                  <div className="flex-shrink-0">
                    {getStatusBadge(loc.status)}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
};
