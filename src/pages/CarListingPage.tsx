import React, { useState, useMemo } from 'react';
import { Header } from '../components/Header/Header';
import { CarSearchBar } from '../components/CarSearchBar/CarSearchBar';
import { Breadcrumbs } from '../components/ui/Breadcrumbs';
import { CategoryIcon } from '../components/CategoryIcon/CategoryIcon';
import { VehicleCard } from '../components/VehicleCard/VehicleCard';
import { Filtro } from '../components/ui/Filtro';
import { Footer } from '../components/Footer/Footer';
import { useVeiculos } from '../hooks/useVeiculos';

export const CarListingPage: React.FC = () => {
  const ITEMS_PER_PAGE = 8;

  // Search parameters state
  const [filtros, setFiltros] = useState<{
    localidade?: string;
    dataRetirada?: string;
    dataDevolucao?: string;
  }>({});

  // Fetch available vehicles
  const { veiculos, loading, error } = useVeiculos(filtros);

  // Filters & sorting states
  const [activeCategories, setActiveCategories] = useState<string[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [sortBy, setSortBy] = useState<string>('none');
  
  // Pagination page state
  const [page, setPage] = useState(1);

  const handleSearch = (params: any) => {
    setFiltros({
      localidade: params.localRetirada,
      dataRetirada: params.dataRetirada,
      dataDevolucao: params.dataDevolucao,
    });
    setPage(1); // Reset page on new search
  };

  const toggleCategoryFeature = (feature: string) => {
    setActiveCategories((prev) =>
      prev.includes(feature)
        ? prev.filter((item) => item !== feature)
        : [...prev, feature]
    );
    setPage(1); // Reset page on filter change
  };

  const handleCategoryChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedCategory(e.target.value);
    setPage(1);
  };

  const handleSortChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSortBy(e.target.value);
    setPage(1);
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

    if (selectedCategory !== 'all') {
      result = result.filter(
        (v) => v.categoria?.toLowerCase() === selectedCategory.toLowerCase()
      );
    }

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

    if (sortBy === 'price-asc') {
      result.sort((a, b) => Number(a.preco_por_dia) - Number(b.preco_por_dia));
    } else if (sortBy === 'price-desc') {
      result.sort((a, b) => Number(b.preco_por_dia) - Number(a.preco_por_dia));
    }

    return result;
  }, [veiculos, selectedCategory, activeCategories, sortBy]);

  // Paginated list based on page * ITEMS_PER_PAGE
  const paginatedVeiculos = useMemo(() => {
    return filteredAndSortedVeiculos.slice(0, page * ITEMS_PER_PAGE);
  }, [filteredAndSortedVeiculos, page]);

  const hasMore = paginatedVeiculos.length < filteredAndSortedVeiculos.length;

  const handleLoadMore = () => {
    setPage((prev) => prev + 1);
  };

  const handleClearFilters = () => {
    setActiveCategories([]);
    setSelectedCategory('all');
    setSortBy('none');
    setPage(1);
  };

  const breadcrumbItems = [
    { label: 'Início', to: '/' },
    { label: 'Catálogo' }
  ];

  return (
    <div className="flex flex-col min-h-screen bg-neutral-background">
      <Header />
      
      {/* Top Search Bar */}
      <CarSearchBar onSearch={handleSearch} />

      <main className="flex-1 max-w-[1480px] w-full mx-auto px-md md:px-lg py-lg flex flex-col gap-md">
        {/* Breadcrumbs */}
        <Breadcrumbs items={breadcrumbItems} />

        <h1 className="font-exo text-heading-md text-neutral-black tracking-tight leading-none text-left mt-xxs">
          Catálogo Completo
        </h1>

        {/* Feature Filters list */}
        <div className="flex flex-wrap items-center gap-sm mt-xs">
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

        {/* Sorting and category select bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between border-t border-neutral-divisor pt-md gap-md">
          <div className="flex items-center gap-sm">
            {/* Category Dropdown */}
            <div className="flex items-center gap-xxs">
              <span className="font-inter text-body-sm text-neutral-text">Categoria:</span>
              <select
                value={selectedCategory}
                onChange={handleCategoryChange}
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
                onChange={handleSortChange}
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
            onClick={() => {
              setSelectedCategory('all');
              setPage(1);
            }}
          />
          <Filtro
            label="Hatch"
            active={selectedCategory === 'hatch'}
            onClick={() => {
              setSelectedCategory('hatch');
              setPage(1);
            }}
          />
          <Filtro
            label="Sedan"
            active={selectedCategory === 'sedan'}
            onClick={() => {
              setSelectedCategory('sedan');
              setPage(1);
            }}
          />
          <Filtro
            label="SUV"
            active={selectedCategory === 'suv'}
            onClick={() => {
              setSelectedCategory('suv');
              setPage(1);
            }}
          />
        </div>

        {/* Grid or Status Screens */}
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
              Não encontramos resultados para seus filtros atuais.
            </p>
            <button
              onClick={handleClearFilters}
              className="mt-md px-md py-xs bg-primary hover:bg-primary-dark text-white rounded-xs font-inter text-body-md transition-colors"
            >
              Limpar Filtros
            </button>
          </div>
        ) : (
          <div className="flex flex-col gap-lg items-center">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-md justify-items-center w-full">
              {paginatedVeiculos.map((veiculo) => (
                <VehicleCard key={veiculo.id} veiculo={veiculo} size="sm" />
              ))}
            </div>

            {/* Pagination Load More Button */}
            {hasMore && (
              <button
                onClick={handleLoadMore}
                className="px-lg py-sm border border-primary text-primary hover:bg-primary hover:text-white rounded-xs font-inter text-body-md transition-colors duration-200"
              >
                Carregar mais veículos
              </button>
            )}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
};
