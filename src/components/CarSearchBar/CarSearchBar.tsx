import React, { useState } from 'react';
import { BotaoSecundario } from '../ui/BotaoSecundario';

interface CarSearchBarProps {
  onSearch?: (params: {
    localRetirada: string;
    dataRetirada: string;
    horaRetirada: string;
    localDevolucao: string;
    dataDevolucao: string;
    horaDevolucao: string;
    devolucaoDiferente: boolean;
  }) => void;
  defaultValues?: {
    localRetirada?: string;
    dataRetirada?: string;
    horaRetirada?: string;
    localDevolucao?: string;
    dataDevolucao?: string;
    horaDevolucao?: string;
    devolucaoDiferente?: boolean;
  };
}

export const CarSearchBar: React.FC<CarSearchBarProps> = ({ onSearch, defaultValues }) => {
  const [localRetirada, setLocalRetirada] = useState(defaultValues?.localRetirada || '');
  const [dataRetirada, setDataRetirada] = useState(defaultValues?.dataRetirada || '');
  const [horaRetirada, setHoraRetirada] = useState(defaultValues?.horaRetirada || '12:00');
  
  const [localDevolucao, setLocalDevolucao] = useState(defaultValues?.localDevolucao || '');
  const [dataDevolucao, setDataDevolucao] = useState(defaultValues?.dataDevolucao || '');
  const [horaDevolucao, setHoraDevolucao] = useState(defaultValues?.horaDevolucao || '12:00');

  const [devolucaoDiferente, setDevolucaoDiferente] = useState(defaultValues?.devolucaoDiferente || false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    let finalDataDevolucao = dataDevolucao;
    let finalHoraDevolucao = horaDevolucao;

    if (!devolucaoDiferente) {
      if (dataRetirada) {
        const pickup = new Date(`${dataRetirada}T00:00:00`);
        pickup.setDate(pickup.getDate() + 1);
        finalDataDevolucao = pickup.toISOString().split('T')[0];
      }
      finalHoraDevolucao = horaRetirada;
    }

    if (onSearch) {
      onSearch({
        localRetirada,
        dataRetirada,
        horaRetirada,
        localDevolucao: devolucaoDiferente ? localDevolucao : localRetirada,
        dataDevolucao: devolucaoDiferente ? dataDevolucao : finalDataDevolucao,
        horaDevolucao: devolucaoDiferente ? horaDevolucao : finalHoraDevolucao,
        devolucaoDiferente
      });
    }
  };

  const horas = Array.from({ length: 24 }, (_, i) => `${String(i).padStart(2, '0')}:00`);

  return (
    <form
      onSubmit={handleSubmit}
      className="w-full bg-primary-dark text-white py-[40px] xl:px-[360px] md:px-[60px] px-md transition-all duration-300"
    >
      <div className="flex flex-col gap-sm">
        {/* Toggle option */}
        <label className="flex items-center gap-xs font-inter text-body-sm font-medium cursor-pointer select-none self-start">
          <input
            type="checkbox"
            checked={devolucaoDiferente}
            onChange={(e) => setDevolucaoDiferente(e.target.checked)}
            className="w-4 h-4 accent-secondary rounded border-white/40 focus:ring-secondary focus:ring-offset-primary-dark focus:ring-2"
          />
          <span>Devolver em outro local / data diferente</span>
        </label>

        {/* Search Fields Grid */}
        <div className={`grid grid-cols-1 ${devolucaoDiferente ? 'lg:grid-cols-4' : 'lg:grid-cols-3'} md:grid-cols-2 gap-sm items-end`}>
          
          {/* Local de Retirada */}
          <div className="flex flex-col gap-xxs text-left">
            <span className="font-inter text-body-xs font-medium opacity-90">Local de Retirada</span>
            <div className="relative">
              <span className="material-icons absolute left-xs top-1/2 -translate-y-1/2 text-white/70 text-body-md select-none">
                location_on
              </span>
              <input
                type="text"
                placeholder="Qual filial deseja retirar?"
                value={localRetirada}
                onChange={(e) => setLocalRetirada(e.target.value)}
                className="w-full pl-lg pr-xs py-xs bg-white/10 border border-white/40 rounded-xs font-inter text-body-sm text-white placeholder:text-white/60 focus:outline-none focus:ring-2 focus:ring-white focus:bg-white/20 transition-all"
                required
              />
            </div>
          </div>

          {/* Data Retirada */}
          <div className="flex flex-col gap-xxs text-left">
            <span className="font-inter text-body-xs font-medium opacity-90">Data Retirada</span>
            <div className="relative">
              <span className="material-icons absolute left-xs top-1/2 -translate-y-1/2 text-white/70 text-body-md select-none">
                calendar_month
              </span>
              <input
                type="date"
                value={dataRetirada}
                onChange={(e) => setDataRetirada(e.target.value)}
                className="w-full pl-lg pr-xs py-xs bg-white/10 border border-white/40 rounded-xs font-inter text-body-sm text-white focus:outline-none focus:ring-2 focus:ring-white focus:bg-white/20 transition-all [color-scheme:dark]"
                required
              />
            </div>
          </div>

          {/* Horário Retirada */}
          <div className="flex flex-col gap-xxs text-left">
            <span className="font-inter text-body-xs font-medium opacity-90">Horário Retirada</span>
            <div className="relative">
              <span className="material-icons absolute left-xs top-1/2 -translate-y-1/2 text-white/70 text-body-md select-none">
                access_time
              </span>
              <select
                value={horaRetirada}
                onChange={(e) => setHoraRetirada(e.target.value)}
                className="w-full pl-lg pr-xs py-xs bg-white/10 border border-white/40 rounded-xs font-inter text-body-sm text-white focus:outline-none focus:ring-2 focus:ring-white focus:bg-white/20 transition-all appearance-none cursor-pointer"
              >
                {horas.map((hora) => (
                  <option key={hora} value={hora} className="bg-secondary text-white">
                    {hora}
                  </option>
                ))}
              </select>
              <span className="material-icons absolute right-xs top-1/2 -translate-y-1/2 text-white/70 text-body-md pointer-events-none select-none">
                keyboard_arrow_down
              </span>
            </div>
          </div>

          {/* Local de Devolução (Condicional) */}
          {devolucaoDiferente && (
            <div className="flex flex-col gap-xxs text-left">
              <span className="font-inter text-body-xs font-medium opacity-90">Local de Devolução</span>
              <div className="relative">
                <span className="material-icons absolute left-xs top-1/2 -translate-y-1/2 text-white/70 text-body-md select-none">
                  location_on
                </span>
                <input
                  type="text"
                  placeholder="Qual filial deseja devolver?"
                  value={localDevolucao}
                  onChange={(e) => setLocalDevolucao(e.target.value)}
                  className="w-full pl-lg pr-xs py-xs bg-white/10 border border-white/40 rounded-xs font-inter text-body-sm text-white placeholder:text-white/60 focus:outline-none focus:ring-2 focus:ring-white focus:bg-white/20 transition-all"
                  required={devolucaoDiferente}
                />
              </div>
            </div>
          )}

          {/* Data e Horário Devolução (Condicionais / Se não for diferente, são calculados ou configurados no submit) */}
          {devolucaoDiferente && (
            <>
              {/* Data Devolução */}
              <div className="flex flex-col gap-xxs text-left">
                <span className="font-inter text-body-xs font-medium opacity-90">Data Devolução</span>
                <div className="relative">
                  <span className="material-icons absolute left-xs top-1/2 -translate-y-1/2 text-white/70 text-body-md select-none">
                    calendar_month
                  </span>
                  <input
                    type="date"
                    value={dataDevolucao}
                    onChange={(e) => setDataDevolucao(e.target.value)}
                    className="w-full pl-lg pr-xs py-xs bg-white/10 border border-white/40 rounded-xs font-inter text-body-sm text-white focus:outline-none focus:ring-2 focus:ring-white focus:bg-white/20 transition-all [color-scheme:dark]"
                    required={devolucaoDiferente}
                  />
                </div>
              </div>

              {/* Horário Devolução */}
              <div className="flex flex-col gap-xxs text-left">
                <span className="font-inter text-body-xs font-medium opacity-90">Horário Devolução</span>
                <div className="relative">
                  <span className="material-icons absolute left-xs top-1/2 -translate-y-1/2 text-white/70 text-body-md select-none">
                    access_time
                  </span>
                  <select
                    value={horaDevolucao}
                    onChange={(e) => setHoraDevolucao(e.target.value)}
                    className="w-full pl-lg pr-xs py-xs bg-white/10 border border-white/40 rounded-xs font-inter text-body-sm text-white focus:outline-none focus:ring-2 focus:ring-white focus:bg-white/20 transition-all appearance-none cursor-pointer"
                  >
                    {horas.map((hora) => (
                      <option key={hora} value={hora} className="bg-secondary text-white">
                        {hora}
                      </option>
                    ))}
                  </select>
                  <span className="material-icons absolute right-xs top-1/2 -translate-y-1/2 text-white/70 text-body-md pointer-events-none select-none">
                    keyboard_arrow_down
                  </span>
                </div>
              </div>
            </>
          )}

          {/* Botão Buscar */}
          <div className={`flex flex-col ${devolucaoDiferente ? 'lg:col-span-4' : 'lg:col-span-3'} md:col-span-2 mt-xs`}>
            <BotaoSecundario type="submit" className="w-full">
              Buscar Veículo
            </BotaoSecundario>
          </div>

        </div>
      </div>
    </form>
  );
};
