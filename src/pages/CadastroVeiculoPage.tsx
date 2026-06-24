import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Header } from '../components/Header/Header';
import { CampoDeTexto } from '../components/ui/CampoDeTexto';
import { BotaoPrimario } from '../components/ui/BotaoPrimario';
import { Footer } from '../components/Footer/Footer';
import { supabase } from '../lib/supabase';

interface MarcaOption {
  id: string;
  nome: string;
}

export const CadastroVeiculoPage: React.FC = () => {
  const navigate = useNavigate();

  const [marcas, setMarcas] = useState<MarcaOption[]>([]);

  // Form states
  const [modelo, setModelo] = useState('');
  const [marcaId, setMarcaId] = useState('');
  const [novaMarcaNome, setNovaMarcaNome] = useState('');
  const [ano, setAno] = useState('');
  const [cor, setCor] = useState('');
  const [categoria, setCategoria] = useState('hatch');
  const [transmissao, setTransmissao] = useState<'manual' | 'automatico'>('manual');
  const [placa, setPlaca] = useState('');
  const [precoPorDia, setPrecoPorDia] = useState('');
  const [capacidadePassageiros, setCapacidadePassageiros] = useState('5');
  const [capacidadeMalas, setCapacidadeMalas] = useState('2');
  
  // Checkboxes
  const [arCondicionado, setArCondicionado] = useState(false);
  const [travaEletrica, setTravaEletrica] = useState(false);
  const [freioAbs, setFreioAbs] = useState(false);
  const [direcaoHidraulica, setDirecaoHidraulica] = useState(false);
  const [eletrico, setEletrico] = useState(false);

  // File Upload states
  const [images, setImages] = useState<File[]>([]);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [createdVeiculoId, setCreatedVeiculoId] = useState<string | null>(null);

  useEffect(() => {
    // Fetch brands on mount
    const loadMarcas = async () => {
      try {
        const { data, error } = await supabase
          .from('marcas')
          .select('id, nome')
          .order('nome', { ascending: true });

        if (error) throw error;
        setMarcas(data || []);
      } catch (err: any) {
        console.error('Erro ao buscar marcas:', err.message);
      }
    };

    loadMarcas();
  }, []);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const filesArray = Array.from(e.target.files);
      const totalImages = [...images, ...filesArray].slice(0, 6); // Max 6 files
      setImages(totalImages);

      const previews = totalImages.map((file) => URL.createObjectURL(file));
      setImagePreviews(previews);
    }
  };

  const removeImage = (index: number) => {
    const updatedImages = images.filter((_, i) => i !== index);
    setImages(updatedImages);

    const updatedPreviews = imagePreviews.filter((_, i) => i !== index);
    setImagePreviews(updatedPreviews);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    setSubmitting(true);

    if (marcaId === 'nova' && !novaMarcaNome.trim()) {
      setSubmitError('Por favor, digite o nome da nova marca.');
      setSubmitting(false);
      return;
    }

    if (images.length === 0) {
      setSubmitError('Por favor, envie pelo menos uma imagem do veículo.');
      setSubmitting(false);
      return;
    }

    const formData = new FormData();
    formData.append('modelo', modelo);
    formData.append('marcaId', marcaId === 'nova' ? '' : marcaId);
    formData.append('novaMarcaNome', novaMarcaNome);
    formData.append('novaMarcaLogo', '');
    formData.append('ano', ano);
    formData.append('cor', cor);
    formData.append('categoria', categoria);
    formData.append('transmissao', transmissao);
    formData.append('placa', placa);
    formData.append('precoPorDia', precoPorDia);
    formData.append('capacidadePassageiros', capacidadePassageiros);
    formData.append('capacidadeMalas', capacidadeMalas);
    formData.append('arCondicionado', arCondicionado ? 'true' : 'false');
    formData.append('travaEletrica', travaEletrica ? 'true' : 'false');
    formData.append('freioAbs', freioAbs ? 'true' : 'false');
    formData.append('direcaoHidraulica', direcaoHidraulica ? 'true' : 'false');
    formData.append('eletrico', eletrico ? 'true' : 'false');

    images.forEach((img) => {
      formData.append('imagens[]', img);
    });

    try {
      const { data, error } = await supabase.functions.invoke('cadastrar-veiculo', {
        method: 'POST',
        body: formData,
      });

      if (error) {
        throw new Error(error.message || 'Erro ao cadastrar veículo');
      }

      if (data?.id) {
        setCreatedVeiculoId(data.id);
      }
    } catch (err: any) {
      setSubmitError(err.message || 'Erro inesperado ao cadastrar o veículo.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-neutral-background">
      <Header />

      <main className="flex-1 max-w-[800px] w-full mx-auto px-md py-lg text-left">
        {createdVeiculoId ? (
          /* Success Screen */
          <div className="bg-white border border-neutral-details rounded-modal shadow-elevation-2 p-lg text-center flex flex-col items-center gap-md py-xl">
            <span className="material-icons text-feedback-positive text-[64px] select-none">
              check_circle
            </span>
            <div>
              <h2 className="font-exo text-heading-xs text-neutral-black">Veículo Cadastrado com Sucesso!</h2>
              <p className="font-inter text-body-md text-neutral-text mt-xxs">
                O veículo já está disponível no catálogo para locação.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-sm w-full max-w-[400px] mt-md">
              <BotaoPrimario
                onClick={() => navigate(`/carros/${createdVeiculoId}`)}
                className="flex-1"
              >
                Ver Detalhes
              </BotaoPrimario>
              <button
                onClick={() => {
                  setCreatedVeiculoId(null);
                  setModelo('');
                  setMarcaId('');
                  setNovaMarcaNome('');
                  setAno('');
                  setCor('');
                  setPlaca('');
                  setPrecoPorDia('');
                  setImages([]);
                  setImagePreviews([]);
                }}
                className="flex-1 px-md py-xs border border-primary text-primary hover:bg-primary/5 rounded-xs font-inter text-body-md transition-colors"
              >
                Cadastrar Outro
              </button>
            </div>
          </div>
        ) : (
          /* Form Screen */
          <form
            onSubmit={handleSubmit}
            className="bg-white border border-neutral-details rounded-modal shadow-elevation-2 p-md flex flex-col gap-lg"
          >
            <div className="border-b border-neutral-divisor pb-xs">
              <h1 className="font-exo text-heading-xs text-neutral-black tracking-tight font-bold">
                Cadastrar Novo Veículo
              </h1>
              <p className="font-inter text-body-sm text-neutral-text">
                Preencha os dados e características para cadastrar um veículo na frota.
              </p>
            </div>

            {submitError && (
              <div className="bg-feedback-negative/10 border border-feedback-negative text-feedback-negative rounded-xs p-xs font-inter text-body-xs">
                {submitError}
              </div>
            )}

            {/* Section 1: Dados do Veículo */}
            <div className="flex flex-col gap-sm">
              <h3 className="font-exo text-body-md font-bold text-secondary border-b border-neutral-divisor pb-xxs">
                1. Dados do Veículo
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-sm">
                <CampoDeTexto
                  label="Modelo"
                  placeholder="Ex: HB20 1.0 Flex"
                  value={modelo}
                  onChange={(e) => setModelo(e.target.value)}
                  required
                />

                {/* Brands Selection */}
                <div className="flex flex-col gap-xxs">
                  <label className="font-inter text-body-md text-neutral-text">Marca</label>
                  <select
                    value={marcaId}
                    onChange={(e) => setMarcaId(e.target.value)}
                    className="w-full px-md py-[12px] bg-white border border-neutral-text rounded-xs font-inter text-body-md text-neutral-black focus:outline-none focus:ring-1 focus:ring-color-focus"
                    required
                  >
                    <option value="">Selecione uma marca</option>
                    {marcas.map((m) => (
                      <option key={m.id} value={m.id}>{m.nome}</option>
                    ))}
                    <option value="nova">-- Cadastrar Nova Marca --</option>
                  </select>
                </div>
              </div>

              {/* Conditional input for new brand */}
              {marcaId === 'nova' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-sm">
                  <CampoDeTexto
                    label="Nome da Nova Marca"
                    placeholder="Ex: Hyundai"
                    value={novaMarcaNome}
                    onChange={(e) => setNovaMarcaNome(e.target.value)}
                    required
                  />
                  <div />
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-3 gap-sm">
                <CampoDeTexto
                  label="Ano"
                  type="number"
                  placeholder="Ex: 2024"
                  value={ano}
                  onChange={(e) => setAno(e.target.value)}
                  required
                />
                <CampoDeTexto
                  label="Cor"
                  placeholder="Ex: Prata"
                  value={cor}
                  onChange={(e) => setCor(e.target.value)}
                  required
                />
                <CampoDeTexto
                  label="Placa"
                  placeholder="Ex: ABC-1234"
                  value={placa}
                  onChange={(e) => setPlaca(e.target.value)}
                  required
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-sm">
                <div className="flex flex-col gap-xxs">
                  <label className="font-inter text-body-md text-neutral-text">Categoria</label>
                  <select
                    value={categoria}
                    onChange={(e) => setCategoria(e.target.value)}
                    className="w-full px-md py-[12px] bg-white border border-neutral-text rounded-xs font-inter text-body-md text-neutral-black focus:outline-none focus:ring-1 focus:ring-color-focus"
                  >
                    <option value="hatch">Hatch</option>
                    <option value="sedan">Sedan</option>
                    <option value="suv">SUV</option>
                  </select>
                </div>
                <div className="flex flex-col gap-xxs">
                  <label className="font-inter text-body-md text-neutral-text">Transmissão</label>
                  <select
                    value={transmissao}
                    onChange={(e) => setTransmissao(e.target.value as any)}
                    className="w-full px-md py-[12px] bg-white border border-neutral-text rounded-xs font-inter text-body-md text-neutral-black focus:outline-none focus:ring-1 focus:ring-color-focus"
                  >
                    <option value="manual">Manual</option>
                    <option value="automatico">Automático</option>
                  </select>
                </div>
                <CampoDeTexto
                  label="Preço por Dia (R$)"
                  type="number"
                  placeholder="Ex: 120"
                  value={precoPorDia}
                  onChange={(e) => setPrecoPorDia(e.target.value)}
                  required
                />
              </div>
            </div>

            {/* Section 2: Capacidade */}
            <div className="flex flex-col gap-sm">
              <h3 className="font-exo text-body-md font-bold text-secondary border-b border-neutral-divisor pb-xxs">
                2. Capacidade
              </h3>
              <div className="grid grid-cols-2 gap-sm">
                <CampoDeTexto
                  label="Passageiros"
                  type="number"
                  value={capacidadePassageiros}
                  onChange={(e) => setCapacidadePassageiros(e.target.value)}
                  required
                />
                <CampoDeTexto
                  label="Malas"
                  type="number"
                  value={capacidadeMalas}
                  onChange={(e) => setCapacidadeMalas(e.target.value)}
                  required
                />
              </div>
            </div>

            {/* Section 3: Características */}
            <div className="flex flex-col gap-sm">
              <h3 className="font-exo text-body-md font-bold text-secondary border-b border-neutral-divisor pb-xxs">
                3. Características
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-sm">
                <label className="flex items-center gap-xs font-inter text-body-md cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={arCondicionado}
                    onChange={(e) => setArCondicionado(e.target.checked)}
                    className="w-4 h-4 rounded text-primary focus:ring-primary"
                  />
                  <span>Ar-condicionado</span>
                </label>
                <label className="flex items-center gap-xs font-inter text-body-md cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={travaEletrica}
                    onChange={(e) => setTravaEletrica(e.target.checked)}
                    className="w-4 h-4 rounded text-primary focus:ring-primary"
                  />
                  <span>Trava Elétrica</span>
                </label>
                <label className="flex items-center gap-xs font-inter text-body-md cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={freioAbs}
                    onChange={(e) => setFreioAbs(e.target.checked)}
                    className="w-4 h-4 rounded text-primary focus:ring-primary"
                  />
                  <span>Freio ABS</span>
                </label>
                <label className="flex items-center gap-xs font-inter text-body-md cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={direcaoHidraulica}
                    onChange={(e) => setDirecaoHidraulica(e.target.checked)}
                    className="w-4 h-4 rounded text-primary focus:ring-primary"
                  />
                  <span>Direção Hidráulica</span>
                </label>
                <label className="flex items-center gap-xs font-inter text-body-md cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={eletrico}
                    onChange={(e) => setEletrico(e.target.checked)}
                    className="w-4 h-4 rounded text-primary focus:ring-primary"
                  />
                  <span>Elétrico</span>
                </label>
              </div>
            </div>

            {/* Section 4: Imagens */}
            <div className="flex flex-col gap-sm">
              <h3 className="font-exo text-body-md font-bold text-secondary border-b border-neutral-divisor pb-xxs">
                4. Imagens (Máx. 6)
              </h3>
              
              <div className="flex flex-col gap-sm">
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={handleImageChange}
                  className="w-full text-body-sm font-inter text-neutral-text file:mr-md file:py-xs file:px-md file:rounded-xs file:border-0 file:bg-primary/10 file:text-primary file:font-semibold file:cursor-pointer hover:file:bg-primary/20"
                />

                {/* Previews Grid */}
                {imagePreviews.length > 0 && (
                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-xs mt-xs">
                    {imagePreviews.map((preview, index) => (
                      <div key={index} className="relative w-full h-[60px] bg-neutral-divisor rounded-xs overflow-hidden border border-neutral-details group">
                        <img src={preview} alt={`Preview ${index + 1}`} className="w-full h-full object-cover" />
                        <button
                          type="button"
                          onClick={() => removeImage(index)}
                          className="absolute inset-0 bg-feedback-negative/80 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity focus:opacity-100 focus:outline-none"
                          aria-label={`Remover imagem ${index + 1}`}
                        >
                          <span className="material-icons text-body-lg">delete</span>
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <BotaoPrimario
              type="submit"
              loading={submitting}
              className="w-full mt-md"
            >
              Cadastrar Veículo
            </BotaoPrimario>

          </form>
        )}
      </main>

      <Footer />
    </div>
  );
};
