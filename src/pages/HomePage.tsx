import React, { useState, useMemo } from 'react';
import { Header } from '../components/Header/Header';
import { CarSearchBar } from '../components/CarSearchBar/CarSearchBar';
import { CategoryIcon } from '../components/CategoryIcon/CategoryIcon';
import { VehicleCard } from '../components/VehicleCard/VehicleCard';
import { Filtro } from '../components/ui/Filtro';
import { Footer } from '../components/Footer/Footer';
import { useVeiculos } from '../hooks/useVeiculos';
import heroCar from '../assets/hero-car.png';

export const HomePage: React.FC = () => {
  // Search parameters state
  const [filtros, setFiltros] = useState<{
    localidade?: string;
    dataRetirada?: string;
    dataDevolucao?: string;
  }>({});

  // Fetch available vehicles
  const { veiculos, loading, error } = useVeiculos(filtros);

  // Client-side feature filters
  const [activeCategories, setActiveCategories] = useState<string[]>([]);
  // Sorting order: none, price-asc, price-desc
  const [sortBy, setSortBy] = useState<string>('none');
  // Category filter: all or matching specific string (e.g. hatch, suv, sedan)
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const handleSearch = (params: any) => {
    setFiltros({
      localidade: params.localRetirada,
      dataRetirada: params.dataRetirada,
      dataDevolucao: params.dataDevolucao,
    });
  };

  const toggleCategoryFeature = (feature: string) => {
    setActiveCategories((prev) =>
      prev.includes(feature)
        ? prev.filter((item) => item !== feature)
        : [...prev, feature]
    );
  };

  const featureOptions = [
    { key: 'ar_condicionado', label: 'Ar-condicionado', icon: 'ac_unit' },
    { key: 'trava_eletrica', label: 'Trava elétrica', icon: 'lock' },
    { key: 'freio_abs', label: 'Freio ABS', icon: 'do_not_disturb' },
    { key: 'direcao_hidraulica', label: 'Direção hidráulica', icon: 'navigation' },
    { key: 'eletrico', label: 'Elétrico', icon: 'bolt' },
  ];

  // Process filters and sorting in-memory
  const filteredAndSortedVeiculos = useMemo(() => {
    let result = [...veiculos];

    // 1. Filter by category dropdown (Hatch, SUV, Sedan, etc.)
    if (selectedCategory !== 'all') {
      result = result.filter(
        (v) => v.categoria?.toLowerCase() === selectedCategory.toLowerCase()
      );
    }

    // 2. Filter by active category features (AC, Lock, ABS, etc.)
    if (activeCategories.length > 0) {
      result = result.filter((v) =>
        activeCategories.every((feat) => {
          if (feat === 'ar_condicionado') return v.ar_condicionado;
          if (feat === 'trava_eletrica') return v.trava_eletrica;
          if (feat === 'freio_abs') return v.freio_abs;
          if (feat === 'direcao_hidraulica') return v.direcao_hidraulica;
          if (feat === 'eletrico') return v.eletrico;
          return true;
        })
      );
    }

    // 3. Sort by price
    if (sortBy === 'price-asc') {
      result.sort((a, b) => Number(a.preco_por_dia) - Number(b.preco_por_dia));
    } else if (sortBy === 'price-desc') {
      result.sort((a, b) => Number(b.preco_por_dia) - Number(a.preco_por_dia));
    }

    return result;
  }, [veiculos, selectedCategory, activeCategories, sortBy]);

  return (
    <div className="flex flex-col min-h-screen bg-neutral-background">
      <Header />
      
      {/* Search Bar / Hero Section */}
      <CarSearchBar onSearch={handleSearch} />

      {/* Hero Banner Section */}
      <div className="w-full bg-secondary-dark text-white relative overflow-hidden h-auto lg:h-[500px] flex items-center">
        <div className="max-w-[1480px] w-full mx-auto px-md md:px-lg py-lg lg:py-0 flex flex-col lg:flex-row items-start lg:items-center justify-between h-full relative">
          {/* Left Text */}
          <div className="flex flex-col items-start text-left gap-xs z-10 max-w-[650px]">
            <h1 className="font-exo font-bold text-[36px] md:text-[56px] lg:text-[68px] leading-[1.1] tracking-tight">
              <span className="text-primary block">Encontre o carro ideal</span>
              <span className="text-white block">para todas as ocasiões</span>
            </h1>
            <p className="font-inter text-body-lg text-neutral-divisor opacity-80 mt-xxs">
              Alugue com facilidade, segurança e a melhor experiência de viagem.
            </p>
          </div>

          {/* Right Image - positioned absolutely on desktop to touch bottom and right edges */}
          <div className="w-full lg:w-auto flex justify-center lg:justify-end mt-md lg:mt-0 select-none pointer-events-none lg:absolute lg:right-0 lg:bottom-0 lg:h-[95%] lg:max-h-[480px] xl:max-h-none xl:h-[105%]">
            <img
              src={heroCar}
              alt="Carro Hermex"
              className="w-full max-w-[450px] md:max-w-[550px] lg:max-w-none lg:h-full lg:w-auto object-contain object-bottom"
            />
          </div>
        </div>
      </div>

      <main className="flex-1 max-w-[1480px] w-full mx-auto px-md md:px-lg py-lg flex flex-col gap-lg">
        {/* Banner Title */}
        <div className="text-left">
          <h1 className="font-exo text-heading-md text-neutral-black tracking-tight leading-none">
            Encontre o veículo ideal para sua próxima rota
          </h1>
          <p className="font-inter text-body-lg text-neutral-text mt-xxs">
            Selecione características adicionais para refinar sua pesquisa
          </p>
        </div>

        {/* Categories / Feature Filters grid */}
        <div className="flex flex-wrap items-center gap-sm">
          {featureOptions.map((opt) => (
            <CategoryIcon
              key={opt.key}
              icon={opt.icon}
              label={opt.label}
              active={activeCategories.includes(opt.key)}
              onClick={() => toggleCategoryFeature(opt.key)}
            />
          ))}
        </div>

        {/* Filters and Sorting Controls */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between border-t border-neutral-divisor pt-md gap-md">
          <div className="flex items-center gap-sm">
            {/* Category Dropdown */}
            <div className="flex items-center gap-xxs">
              <span className="font-inter text-body-sm text-neutral-text">Categoria:</span>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="px-sm py-xxs border border-neutral-details rounded-xs bg-white text-neutral-text text-body-sm focus:outline-none focus:ring-1 focus:ring-primary cursor-pointer"
              >
                <option value="all">Todas</option>
                <option value="hatch">Hatch</option>
                <option value="sedan">Sedan</option>
                <option value="suv">SUV</option>
              </select>
            </div>

            {/* Sort Dropdown */}
            <div className="flex items-center gap-xxs">
              <span className="font-inter text-body-sm text-neutral-text">Ordenar por:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="px-sm py-xxs border border-neutral-details rounded-xs bg-white text-neutral-text text-body-sm focus:outline-none focus:ring-1 focus:ring-primary cursor-pointer"
              >
                <option value="none">Recomendado</option>
                <option value="price-asc">Menor Preço</option>
                <option value="price-desc">Maior Preço</option>
              </select>
            </div>
          </div>

          <div className="font-inter text-body-sm text-neutral-text">
            {filteredAndSortedVeiculos.length} {filteredAndSortedVeiculos.length === 1 ? 'veículo encontrado' : 'veículos encontrados'}
          </div>
        </div>

        {/* Category Filter Chips */}
        <div className="flex flex-wrap items-center justify-center gap-sm mt-xs">
          <Filtro
            label="Todos os Veículos"
            active={selectedCategory === 'all'}
            onClick={() => setSelectedCategory('all')}
          />
          <Filtro
            label="Hatch"
            active={selectedCategory === 'hatch'}
            onClick={() => setSelectedCategory('hatch')}
          />
          <Filtro
            label="Sedan"
            active={selectedCategory === 'sedan'}
            onClick={() => setSelectedCategory('sedan')}
          />
          <Filtro
            label="SUV"
            active={selectedCategory === 'suv'}
            onClick={() => setSelectedCategory('suv')}
          />
        </div>

        {/* Vehicles Grid / Catalog */}
        {loading ? (
          <div className="flex items-center justify-center py-[100px]">
            <span className="material-icons animate-spin text-primary text-5xl">sync</span>
          </div>
        ) : error ? (
          <div className="bg-feedback-negative/10 border border-feedback-negative rounded-xs p-md text-feedback-negative font-medium text-center">
            {error}
          </div>
        ) : filteredAndSortedVeiculos.length === 0 ? (
          <div className="bg-neutral-white border border-neutral-details rounded-xs p-lg text-center shadow-elevation-1 py-xl">
            <span className="material-icons text-neutral-text/50 text-5xl mb-xs select-none">
              search_off
            </span>
            <p className="font-exo text-heading-xs text-neutral-black">Nenhum veículo encontrado</p>
            <p className="font-inter text-body-md text-neutral-text mt-xxs">
              Tente redefinir seus filtros ou pesquisar por outro período.
            </p>
            {activeCategories.length > 0 || selectedCategory !== 'all' || sortBy !== 'none' ? (
              <button
                onClick={() => {
                  setActiveCategories([]);
                  setSelectedCategory('all');
                  setSortBy('none');
                }}
                className="mt-md px-md py-xs bg-primary hover:bg-primary-dark text-white rounded-xs font-inter text-body-md transition-colors"
              >
                Limpar Filtros
              </button>
            ) : null}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-md justify-items-center">
            {filteredAndSortedVeiculos.map((veiculo) => (
              <VehicleCard key={veiculo.id} veiculo={veiculo} size="lg" />
            ))}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
};
