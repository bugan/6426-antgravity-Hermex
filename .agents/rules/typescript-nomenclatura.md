---
trigger: always_on
glob:
description: Regras de TypeScript e Convenções de Nomenclatura
---

# Regras de TypeScript e Convenções de Nomenclatura

Este documento detalha os padrões estritos de digitação no TypeScript, convenções de nomenclatura de identificadores e as 10 Regras Inegociáveis do projeto Hermex.

## 1. Padrões Estritos de TypeScript

O projeto opera sob modo estrito do TypeScript. As seguintes regras são obrigatórias:

### Proibição Absoluta do Tipo `any`
É terminantemente proibido o uso do tipo `any` no código. Se o tipo de um dado for de fato desconhecido (ex: resposta de API genérica ou dados externos brutos), declare-o como `unknown` e execute o afunilamento de tipo (type narrowing) antes de utilizá-lo.

```typescript
// ❌ Incorreto
function parseResponse(data: any) {
  return data.id;
}

// ✅ Correto (Força verificação e garante segurança de tipagem)
function parseResponse(data: unknown) {
  if (typeof data === 'object' && data !== null && 'id' in data) {
    return (data as { id: unknown }).id;
  }
  return null;
}
```

### Interfaces vs. Types
Use as seguintes definições claras para escolha de estruturas:
- **Interfaces:** Devem ser usadas para modelar a estrutura (shape) de objetos, dados e entidades de domínio (ex: `Veiculo`, `Cliente`, `Locacao`).
- **Types:** Devem ser usados para criar apelidos (aliases) de tipos, uniões de tipos primitivos (unions) e mapeamento de chaves ou literais (ex: `ReserveCarStatus = 'idle' | 'submitting' | ...`).

```typescript
// Modelagem de Dados -> interface
interface Veiculo {
  id: string;
  modelo: string;
  ano: number;
}

// Uniões de estado -> type
type ReserveCarStatus = 'idle' | 'submitting' | 'success' | 'error';
type VeiculoId = string;
```

### Proibição de Type Assertion Injustificado (`as`)
Nunca silencie erros do compilador utilizando a instrução `as` sem uma validação prévia. Ao receber dados incertos, valide as propriedades através de funções Type Guard nativas do TypeScript.

```typescript
// ❌ Incorreto (Silencia possíveis inconsistências de dados)
const veiculo = data as Veiculo;

// ✅ Correto (Garante em tempo de execução que a tipagem está correta)
function isVeiculo(data: unknown): data is Veiculo {
  return (
    typeof data === 'object' &&
    data !== null &&
    'id' in data &&
    'modelo' in data
  );
}
```

### Tipagem Explicita de Manipuladores de Eventos do React
Sempre defina e tipa os argumentos de funções manipuladoras de eventos de forma explícita utilizando os tipos nativos do pacote `react`.

```typescript
function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
  // ...
}

function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
  e.preventDefault();
  // ...
}

function handleClick(e: React.MouseEvent<HTMLButtonElement>) {
  // ...
}
```

### Validação Literal com `satisfies`
Utilize o operador `satisfies` ao criar objetos literais estáticos para validar o conteúdo contra uma assinatura estrutural sem perder o poder de inferência de chaves específicas.

```typescript
type ProtectionTier = 'basic' | 'standard' | 'advanced';

const TIER_BY_NAME = {
  'Básica': 'basic',
  'Padrão': 'standard',
  'Avançada': 'advanced',
} satisfies Record<string, ProtectionTier>;
```

---

## 2. Convenções de Nomenclatura

Todas as declarações e identificadores devem seguir a tabela de nomenclatura abaixo:

| Tipo | Convenção | Exemplo |
| :--- | :--- | :--- |
| **Componentes React** | PascalCase | `VehicleCard`, `ReservationForm` |
| **Arquivos de Componente** | PascalCase.tsx | `VehicleCard.tsx` |
| **Hooks customizados** | camelCase com prefixo `use` | `useReserveCar.ts`, `useVeiculos.ts` |
| **Funções de serviço** | camelCase | `fetchVeiculos`, `upsertCliente` |
| **Tipos e Interfaces** | PascalCase | `Veiculo`, `ReserveCarRequest` |
| **Variáveis e Funções locais** | camelCase | `totalDays`, `handleSubmit` |
| **Constantes globais** | SCREAMING_SNAKE_CASE | `ITEMS_PER_PAGE`, `MAX_IMAGES` |
| **Classes CSS (Tailwind)** | kebab-case (padrão) | `bg-primary`, `text-body-md` |
| **Variáveis de ambiente** | SCREAMING_SNAKE_CASE | `VITE_SUPABASE_URL` |
| **Pastas de código** | kebab-case | `car-search-bar/` (ou PascalCase se for componente) |

### Prefixos Especiais para Identificadores
- **Manipuladores de Evento:** Prefixe funções de tratamento de evento com `handle` + Substantivo/Verbo (ex: `handleSubmit`, `handleFilterChange`, `handleCardClick`).
- **Booleanos de Estado:** Prefixe booleanos com verbos/auxiliares adequados:
  - `is` + Adjetivo (ex: `isLoading`, `isSelected`, `isVisible`).
  - `has` + Substantivo (ex: `hasError`, `hasMore`).
  - `can` + Verbo (ex: `canRetry`, `canSubmit`).

---

## 3. Regras Inegociáveis (Resumo de Engenharia)

Estas são as diretrizes de cumprimento estrito. Nenhuma exceção será aberta durante as revisões de código:

1. **TypeScript Estrito:** Sem uso de `any` e sem conversões `as` arbitrárias.
2. **Responsabilidade Única:** Um componente por finalidade. Separação clara entre apresentação, lógica e formulários.
3. **Tailwind Sem Concatenação Dinâmica:** Nunca monte classes dinamicamente em runtime (ex: `bg-${color}`). Use mapeamentos de objetos estáticos.
4. **Segurança de Variáveis de Ambiente:** Variáveis sensíveis e segredos (como a role key do Supabase) nunca devem possuir o prefixo `VITE_` para não serem vazadas no bundle web.
5. **Arquitetura de API Limpa:** Chamadas diretas de requisição (`fetch` ou `supabase`) devem residir exclusivamente dentro da pasta `services/`, nunca em componentes ou diretamente em hooks.
6. **Robustez no Consumo de API:** Trate explicitamente todos os estados de carregamento assíncrono: `loading`, `error`, `empty` (vazio) e `data` (dados carregados).
7. **Idempotência Obrigatória:** Operações de escrita críticas, destrutivas ou de cobrança (como submissão de reservas) devem utilizar chaves de idempotência únicas salvas no cliente.
8. **Prevenção de Memory Leaks:** Cancele todas as requisições assíncronas ativas no retorno de cleanup do `useEffect`.
9. **Foco e Semântica de Navegação:** Elementos de interação e clique devem usar elementos HTML nativos (`<button>` ou `<a>`). Nunca adicione handlers de clique em divs ou spans genéricos (`<div onClick>`).
10. **Chaves Estáveis de Loops:** Sempre utilize identificadores estáveis do banco de dados para a propriedade `key` ao renderizar loops no JSX. O uso de `index` de array é proibido.
