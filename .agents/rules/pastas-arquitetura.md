---
trigger: always_on
glob:
description: Regras de Estrutura e Arquitetura do Projeto (Hermex)
---

# Regras de Estrutura e Arquitetura do Projeto

Este documento estabelece as especificações e regras para a estrutura de pastas, caminhos de importação e configurações do Vite no projeto Hermex.

## 1. Estrutura de Pastas do Projeto (Frontend)

O projeto deve ser organizado estritamente por responsabilidade (domain/responsibility-based) e não por tipo genérico de arquivo, garantindo escalabilidade e modularidade.

A estrutura dentro de `src/` deve seguir o seguinte mapeamento:

```text
src/
├── components/        # Componentes reutilizáveis de apresentação ou negócio
│   └── ui/            # Primitivos de design system (Button, Input, etc.)
├── contexts/          # React Context (estado global leve)
├── hooks/             # Hooks customizados contendo lógica de negócio
├── lib/               # Inicialização de clientes externos (supabase, axios, etc.)
├── pages/             # Componentes de rota (um arquivo principal por rota)
├── services/          # Funções puras de acesso a dados (sem estado do React)
└── types/             # Interfaces e declarações de tipos do TypeScript por domínio
```

### Regra de Escalonamento de Componentes (Regra de Linhas)
Se um componente atingir mais de **150 linhas de código** ou possuir **sub-componentes próprios e exclusivos**, ele deve ser refatorado em uma subpasta contendo:
1. O componente principal (`[ComponentName].tsx`).
2. Os sub-componentes auxiliares exclusivos na mesma pasta.
3. Um arquivo de re-exportação (`index.ts`) para atuar como barrel export.

Exemplo de estrutura física:
```text
components/
└── CarSearchBar/
    ├── CarSearchBar.tsx    # Componente principal
    ├── LocationField.tsx   # Sub-componente exclusivo
    └── index.ts            # Re-exporta CarSearchBar (barrel export)
```

### Regra de Barrel Exports
Sempre utilize re-exportações (`index.ts`) em subpastas de componentes para garantir importações limpas nos arquivos consumidores:

```typescript
// components/CarSearchBar/index.ts
export { CarSearchBar } from './CarSearchBar';
```

Importação limpa no consumidor:
```typescript
import { CarSearchBar } from '@/components/CarSearchBar';
```

---

## 2. Configurações do Vite e Path Aliases

Para evitar caminhos de importação relativos frágeis e extensos (ex: `../../../components/ui/BotaoPrimario`), deve ser configurado e utilizado o alias de caminho `@/*` apontando para o diretório `/src`.

### Resolução de Aliases no `vite.config.ts`
```typescript
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
});
```

### Configuração de Suporte no TypeScript (`tsconfig.app.json`)
```json
{
  "compilerOptions": {
    "paths": {
      "@/*": ["./src/*"]
    }
  }
}
```

---

## 3. Otimização de Build e Divisão de Código (Code Splitting)

Para reduzir o tamanho do bundle inicial e carregar páginas sob demanda, deve ser implementado Lazy Loading em todas as rotas de páginas grandes.

### Padrão de Lazy Loading e Suspense em `App.tsx`
```typescript
import { lazy, Suspense } from 'react';
import { Routes, Route } from 'react-router-dom';
import { PageSkeleton } from '@/components/ui/PageSkeleton';

const CarDetailPage = lazy(() => import('@/pages/CarDetailPage'));
const MyReservationsPage = lazy(() => import('@/pages/MyReservationsPage'));

export function AppRoutes() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Routes>
        <Route path="/carros/:id" element={<CarDetailPage />} />
        <Route path="/perfil/reservas" element={<MyReservationsPage />} />
      </Routes>
    </Suspense>
  );
}
```

### Verificação do Tamanho do Bundle
Para inspecionar o bundle final, utilize o plugin `rollup-plugin-visualizer` durante o build de produção:
```typescript
// vite.config.ts
import { visualizer } from 'rollup-plugin-visualizer';

export default defineConfig({
  plugins: [
    react(),
    visualizer({ open: true }) // Roda npm run build e abre a visualização do tamanho dos módulos
  ],
});
```
