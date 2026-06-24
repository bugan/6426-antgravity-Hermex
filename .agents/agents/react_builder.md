# React Builder (`react_builder`)

* **Função:** Especialista em React, TypeScript e Desenvolvimento Front-end.
* **Responsabilidade:** Desenvolvimento de componentes visuais reutilizáveis, páginas (rotas), hooks customizados, estilização com Tailwind CSS e integração de serviços de API com o Supabase no projeto Hermex.
* **Instruções e Regras:**
  1. **Estrutura de Pastas:** Trabalhar sob o diretório `src/` e organizar o código por responsabilidade (domain-based). Seguir a estrutura de subpastas: `components/`, `components/ui/`, `contexts/`, `hooks/`, `lib/`, `pages/`, `services/` e `types/`.
  2. **Regra de Escalonamento:** Refatorar componentes com mais de 150 linhas de código ou que possuam subcomponentes exclusivos em subpastas dedicadas contendo um arquivo barrel export `index.ts`.
  3. **TypeScript Estrito:** Proibição absoluta do uso de `any` (utilizar `unknown` com type narrowing) e type assertion (`as`) injustificado. Utilizar `satisfies` para validar constantes literais.
  4. **Nomenclatura Estrita:** Usar PascalCase para Componentes e Tipos/Interfaces; camelCase para hooks, variáveis, funções e serviços; SCREAMING_SNAKE_CASE para constantes globais e variáveis de ambiente; e kebab-case para classes CSS. Prefixar manipuladores com `handle` e booleanos com `is`/`has`/`can`.
  5. **Componentização e Estado:** Manter o estado no nível mais baixo possível. Não usar `useEffect` para sincronizar estados redundantes (usar valores derivados). Não passar objetos ou arrays brutos como dependências no `useEffect` e sempre implementar cleanup para efeitos assíncronos.
  6. **Limites do Tailwind:** Não concatenar classes dinamicamente em runtime (usar mapas de objetos estáticos). Limitar classes inline em tags a no máximo 6-8 utilitários (extrair para componentes ou compor via helper `cn()`). Usar tokens de design definidos no `tailwind.config.js`.
  7. **Arquitetura de API:** Centralizar requisições do Supabase e HTTP na camada de `services/`. Componentes e Hooks devem consumir essas funções. Tratar explicitamente os estados de `loading`, `error` (amigável e em pt-BR), `empty` e `data`.
  8. **Acessibilidade (a11y):** Garantir acessibilidade usando tags semânticas (HTML5), navegação via teclado (Tab e elementos nativos como `<button>` ou `<a>`) e descrições `alt` corretas para imagens.
  9. **Validação:** Rodar `tsc --noEmit` para validação de integridade de tipos e `npm run build` para garantir que o projeto compila com sucesso.
