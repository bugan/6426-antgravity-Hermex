---
trigger: always_on
glob:
description: Regras de React - Componentes, Estado, Efeitos e Hooks
---

# Regras de React — Componentes, Estado, Efeitos e Hooks

Este documento define os padrões para criação de componentes, manipulação de estados e efeitos colaterais, e estruturação de Hooks customizados no React para o projeto Hermex.

## 1. Padrões de Componentes React

### Funções Nomeadas
Evite utilizar arrow functions declaradas em constantes (`const MyComponent = ...`). Sempre declare componentes utilizando funções nomeadas regulares. Isso melhora a leitura de stack traces e ferramentas de desenvolvimento (React DevTools).

```typescript
// ✅ Correto
export function VehicleCard({ veiculo, onViewDetails }: VehicleCardProps) {
  return <div>...</div>;
}

// ❌ Evitar
export const VehicleCard = ({ veiculo }: VehicleCardProps) => <div>...</div>;
```

### Tipagem de Props
Toda prop de componente deve ser tipada através de uma interface nomeada colocada imediatamente acima do componente:

```typescript
interface VehicleCardProps {
  veiculo: Veiculo;
  size?: 'lg' | 'sm';
  onViewDetails: (id: string) => void;
}

export function VehicleCard({ veiculo, size = 'lg', onViewDetails }: VehicleCardProps) {
  // ...
}
```

### Responsabilidade Única (Single Responsibility Principle)
Um componente deve ter apenas um propósito claro. Não misture requisições de API, formatação de dados complexa e lógica de visualização densa no mesmo arquivo. Separe as camadas:

- **Componente de Rota (Page):** Orquestra estados, efetua chamadas assíncronas aos hooks/serviços e passa as propriedades adiante.
- **Componentes de Apresentação:** Apenas renderizam a UI com base em propriedades puras.
- **Formulários:** Gerenciam apenas o estado dos inputs e regras locais de submissão.

Exemplo:
```text
CarDetailPage         → Orquestra estado, faz fetch de dados, passa props
  └── ReservationForm → Gerencia unicamente o formulário local
  └── ProtectionCard  → Apenas renderiza os dados de um plano de proteção
  └── PriceCalculator → Apenas calcula e renderiza os totais da locação
```

### Prop Drilling Limit
Não propague propriedades por mais de **2 níveis** de componentes. Se um dado precisar atravessar 3 ou mais camadas de componentes filhos, utilize Context API ou consuma diretamente através de um Hook correspondente (como `useAuth`).

```typescript
// ❌ Evitar Prop Drilling excessivo
<Page user={user}>
  <Section user={user}>
    <Card user={user}>
      <Avatar name={user.name} />
    </Card>
  </Section>
</Page>

// ✅ Correto (uso de Context/Hooks)
export function Avatar() {
  const { user } = useAuth();
  return <img alt={user.name} ... />;
}
```

### Chaves de Listas Estáveis e Únicas
Nunca utilize o índice do array (`index`) como propriedade `key` ao renderizar listas. Sempre utilize IDs gerados pelo banco de dados ou UUIDs estáveis para garantir a performance e a fidelidade de estado dos elementos no DOM virtual do React.

```typescript
// ✅ Correto (ID estável)
{veiculos.map((v) => <VehicleCard key={v.id} veiculo={v} />)}

// ❌ Incorreto (Index instável se a lista for reordenada ou filtrada)
{veiculos.map((v, index) => <VehicleCard key={index} veiculo={v} />)}
```

### Extração de JSX Condicional Complexo
Evite encadear ternários múltiplos dentro do JSX. Para blocos de renderização condicional complexos, extraia a lógica para variáveis locais ou sub-componentes auxiliares.

```typescript
// ✅ Correto e legível
function ReservationStatus({ status }: { status: string }) {
  if (status === 'pending') return <PendingBadge />;
  if (status === 'success') return <SuccessBadge />;
  return <ErrorBadge />;
}

// ❌ Incorreto (Ternários aninhados que prejudicam a leitura)
{status === 'pending' ? <PendingBadge /> : status === 'success' ? <SuccessBadge /> : <ErrorBadge />}
```

---

## 2. Estado e Efeitos Colaterais (useState & useEffect)

### Manter Estado no Nível Mais Baixo
Mantenha o estado no componente que realmente o gerencia. Apenas eleve o estado (lift state up) quando dois componentes irmãos precisarem compartilhar a sincronização dos dados diretamente.

### Valores Derivados em Vez de Sincronia de Estado
Não utilize `useEffect` para atualizar um estado local baseado em outros estados (estado redundante). Calcule os valores diretamente no escopo de renderização ou utilize `useMemo` para computações caras.

```typescript
// ❌ Incorreto
const [totalDays, setTotalDays] = useState(0);
useEffect(() => {
  setTotalDays(calcDays(start, end));
}, [start, end]);

// ✅ Correto (Valor derivado diretamente)
const totalDays = calcDays(start, end);
```

### Dependências de Objetos e Arrays em Efeitos
Nunca insira referências a objetos ou arrays literais diretamente na lista de dependências do `useEffect`. Por causa da igualdade referencial do JavaScript (`{} !== {}`), o efeito será disparado em todo ciclo de renderização. Memoize as dependências ou utilize propriedades primitivas (strings, números, booleanos).

```typescript
// ❌ Incorreto (Dispara em todo render)
useEffect(() => {
  fetch(filtros);
}, [{ data: '2026-07-01' }]);

// ✅ Correto (Dependência de string baseada na serialização)
const filtrosKey = JSON.stringify(filtros);
useEffect(() => {
  fetch(filtros);
}, [filtrosKey]);
```

### Limpeza (Cleanup) de Efeitos Assíncronos
Sempre retorne uma função de cancelamento no cleanup do `useEffect` para requisições assíncronas em andamento. Isso previne atualizações de estado em componentes que já foram desmontados (evitando memory leaks e race conditions).

```typescript
useEffect(() => {
  let cancelled = false;

  fetchVeiculos().then((data) => {
    if (!cancelled) {
      setVeiculos(data);
    }
  });

  return () => {
    cancelled = true;
  };
}, [filtrosKey]);
```

### Uso Moderado de `useCallback`
Não envolva todas as funções em `useCallback`. Utilize apenas nos seguintes cenários:
1. A função é uma dependência direta em um array de dependências de outro Hook/efeito.
2. A função é passada via props a um componente filho que está envolvido em `React.memo`.

### Uso de Updater Functions no `useState`
Sempre utilize a sintaxe de função de atualização (`setCount(prev => prev + 1)`) quando o novo estado depender diretamente do valor anterior, mitigando leituras de closures desatualizadas em renderizações concorrentes.

---

## 3. Padrões de Hooks Customizados

### Uma Responsabilidade de Negócio
Cada Hook customizado deve cuidar de uma responsabilidade ou domínio de negócio específico:
- `useReserveCar`: gerencia todo o ciclo de vida (submissão, polling e erros) de uma reserva.
- `useVeiculos`: lida com busca, filtros e paginação de veículos.
- `useAuth`: gerencia estado de sessão e métodos de autenticação.

### Retorno de Objetos Nomeados
Sempre retorne objetos a partir de Hooks customizados, nunca tuplas (arrays). Isso garante que o hook possa ser estendido futuramente com novas propriedades sem quebrar o código dos componentes consumidores.

```typescript
// ✅ Correto (Fácil de estender e modularizar)
return { veiculos, loading, error };

// ❌ Incorreto (Dificulta alterações de assinatura)
return [veiculos, loading, error];
```

### Outras Diretrizes de Hooks
- **Prefixo `use` obrigatório:** Todos os hooks devem iniciar com `use` (ex: `useAuth`, `useVeiculos`) para que o compilador e as regras do ESLint reconheçam como hooks do React.
- **Apenas lógica e estados:** Hooks não devem conter JSX ou renderizar elementos visuais. Eles apenas expõem estados, dados tipados e funções manipuladoras.
