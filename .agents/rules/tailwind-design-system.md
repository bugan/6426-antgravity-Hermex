---
trigger: always_on
glob:
description: Regras de Tailwind CSS e Design System
---

# Regras de Tailwind CSS e Design System

Este documento define as convenções para estilização, utilização de tokens do Figma e boas práticas com Tailwind CSS no projeto Hermex.

## 1. Organização e Limite de Classes Inline

### Limite de Classes Inline (Legibilidade)
Para evitar poluição do código JSX, não acumule mais de **6 a 8 classes utilitárias** em uma única tag HTML. Quando a marcação necessitar de uma estilização complexa de layout e estados, prefira uma das seguintes soluções:
1. Extraia o elemento para um componente React isolado com variantes bem definidas (ex: componente `<Button>` que encapsula estilos básicos, hover, active, etc.).
2. Utilize a função auxiliar `cn()` para compor as classes de forma condicional e legível.

```typescript
// ❌ Incorreto (Péssima legibilidade e manutenção)
<button className="bg-primary hover:bg-primary-dark text-white font-exo font-bold px-lg py-xs rounded-xs focus:outline-none focus:ring-2 focus:ring-primary-dark disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200 text-body-md">
  Reservar
</button>

// ✅ Correto (Componente extraído e limpo)
<Button variant="primary" size="md">
  Reservar
</Button>
```

### Composição Condicional com a Função `cn()`
Utilize a função utilitária `cn` (que combina `clsx` e `tailwind-merge`) para gerenciar classes condicionais e resolver conflitos de especificidade de CSS do Tailwind de forma limpa.

O helper deve ser centralizado em `src/lib/utils.ts`:
```typescript
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
```

Exemplo de uso:
```typescript
// ✅ Composição segura de classes condicionais
<div className={cn(
  'rounded-xs border px-sm py-xs',
  isActive && 'bg-primary text-white',
  hasError && 'border-feedback-negative'
)}>
  Conteúdo
</div>
```

---

## 2. Restrições do Compilador do Tailwind

### Proibição Absoluta de Concatenação Dinâmica de Classes
O compilador estático do Tailwind CSS realiza uma varredura no código em tempo de build para gerar o arquivo CSS final. Portanto, **nunca** crie classes injetando variáveis de forma dinâmica (ex: `bg-${color}`). Classes compostas dessa forma não serão detectadas e serão eliminadas do CSS de produção.

Use mapas de objetos estáticos para aplicar variações dinâmicas de estilo:

```typescript
// ❌ Incorreto (A classe bg-primary ou bg-secondary será purgada no build final)
const color = 'primary';
return <div className={`bg-${color}`} />;

// ✅ Correto (Tailwind lê as classes estáticas no mapa e as preserva)
const classMap = {
  primary: 'bg-primary',
  secondary: 'bg-secondary'
};
return <div className={classMap[color]} />;
```

### Uso de Design Tokens no `tailwind.config.js`
Nunca utilize valores brutos/hardcodados em propriedades de estilo inline do React (`style={{ backgroundColor: '#F29849' }}`) ou em classes arbitrárias do Tailwind (ex: `bg-[#F29849]`). Todos os tokens de design do Figma (cores, tipografias, sombras, espaçamentos) devem ser declarados no arquivo `tailwind.config.js` e consumidos por meio de nomes de chaves semânticas.

```typescript
// ✅ Correto (Consome o token do design system)
<div className="bg-primary" />

// ❌ Incorreto (Valor de cor arbitrária duplicado fora do config)
<div style={{ backgroundColor: '#F29849' }} />
```

### Uso Moderado da Diretiva `@apply`
Restrinja o uso de `@apply` apenas a arquivos CSS globais (como `src/index.css`) e para elementos HTML nativos que não passam pela engine de renderização do React (como estilos para markdown gerado dinamicamente, reset de tags do browser ou tags básicas de estruturação). Dentro de componentes React de UI, prefira sempre o uso de classes utilitárias e do helper `cn()`.

---

## 3. Consistência e Ordenação de Classes

Para facilitar a leitura rápida de estilos nos arquivos JSX, as classes do Tailwind devem ser escritas seguindo uma ordem conceitual padronizada:

1. **Posicionamento** (`absolute`, `relative`, `top-0`, `z-10`)
2. **Display & Layout** (`flex`, `grid`, `flex-col`, `items-center`, `justify-between`)
3. **Tamanho / Dimensões** (`w-full`, `h-32`, `max-w-sm`)
4. **Espaçamento** (`p-md`, `px-sm`, `py-xs`, `m-auto`, `gap-xs`)
5. **Cores de Fundo e Texto** (`bg-white`, `text-neutral-text`, `opacity-90`)
6. **Tipografia** (`font-exo`, `text-body-md`, `font-bold`)
7. **Bordas** (`border`, `border-gray-200`, `rounded-modal`)
8. **Efeitos & Sombras** (`shadow-elevation-1`, `hover:shadow-elevation-2`)
9. **Transições e Estados** (`transition-shadow`, `duration-200`, `cursor-pointer`, `disabled:opacity-50`)

Exemplo de elemento formatado:
```typescript
<div className="absolute flex flex-col w-full max-w-sm p-md bg-white text-neutral-text rounded-modal shadow-elevation-1 hover:shadow-elevation-2 transition-shadow">
  // ...
</div>
```
