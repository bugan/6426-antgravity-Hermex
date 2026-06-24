---
trigger: always_on
glob:
description: Regras de Acessibilidade, Performance e Segurança
---

# Regras de Acessibilidade, Performance e Segurança

Este documento define os padrões técnicos inegociáveis para garantir acessibilidade digital (a11y), otimização de performance no render do React e segurança de dados do usuário no projeto Hermex.

## 1. Acessibilidade (a11y)

### Foco em Elementos Interativos via Teclado
Todo componente que responda a interações de clique do usuário deve ser acessível e focável por meio do teclado (usando a tecla `Tab`). Utilize elementos HTML nativos semanticamente adequados:
- Use `<button>` para ações na página que acionam comportamentos/funções Javascript.
- Use `<a href="...">` para links de navegação entre rotas ou páginas externas.
- Nunca adicione gatilhos de clique em tags genéricas sem valor semântico (ex: `<div onClick={...}>` ou `<span onClick={...}>`).

### Tags de Imagens com Alternativa Textual (`alt`)
Todas as imagens renderizadas no sistema devem possuir o atributo `alt` preenchido de forma descritiva:
- **Imagens Informativas:** Descreva concisamente o conteúdo da imagem (ex: `alt="Hyundai HB20 2024 cor prata"`).
- **Imagens Decorativas:** Devem possuir alt vazio (`alt=""`) e o atributo `role="presentation"` para que sejam ignoradas pelos leitores de tela.

### Elementos Semânticos do HTML5
Estruture o layout utilizando elementos semânticos do HTML5 (`<header>`, `<nav>`, `<main>`, `<section>`, `<article>`, `<footer>`) para definir a árvore do documento, em vez de aninhar múltiplos blocos de `<div>` sem significado estrutural.

### Cores como Indicador Não-Único de Estado
Nunca utilize a cor como o único canal para transmitir informação ou sinalizar estados (como erros, avisos ou sucesso). Combine sempre cores com ícones explicativos ou texto descritivo correspondente.

```typescript
// ✅ Correto (Cor + Ícone + Mensagem descritiva)
<input className="border-feedback-negative" aria-invalid="true" />
<span className="text-feedback-negative flex items-center gap-xs">
  <span className="material-icons text-body-sm">error</span>
  CPF inválido
</span>
```

### Atributos ARIA em Navegação e Modais
Adicione tags de acessibilidade em elementos de navegação compostos:
- **Breadcrumbs:** Envolva a navegação com `<nav aria-label="Navegação estrutural">`.
- **Modais:** O container principal do modal deve possuir os atributos `role="dialog"`, `aria-modal="true"` e `aria-labelledby="modal-title"`.

---

## 2. Otimização de Performance

### Memoização Baseada em Evidências
Não envolva componentes em `React.memo` ou valores em `useMemo`/`useCallback` de forma preventiva. A otimização deve ocorrer após detecção de queda de desempenho ou re-renderizações desnecessárias medidas através do painel *Profiler* do React DevTools.

### Atributos e Lazy Loading de Imagens
Toda tag de imagem deve declarar propriedades explícitas de tamanho (`width` e `height`) para evitar quebras de layout causadas por reflow do DOM. Além disso, adicione suporte a lazy loading e processamento assíncrono para melhorar o tempo de carregamento da página:

```typescript
<img
  src={imagem.url}
  alt={veiculo.modelo}
  width={320}
  height={160}
  loading="lazy"
  decoding="async"
/>
```

### Otimização com `useMemo` para Cálculos Complexos
Evite realizar computações e filtros pesados diretamente no corpo de renderização do componente. Utilize o Hook `useMemo` para recalcular valores apenas quando as variáveis de entrada de fato mudarem.

```typescript
const totalPrice = useMemo(
  () => calcTotalPrice(start, end, pricePerDay),
  [start, end, pricePerDay]
);
```

### Virtualização de Listas Densas
Para exibições de dados contendo listas extensas (acima de 100 registros renderizados simultaneamente na tela), considere a aplicação de virtualização de listas utilizando bibliotecas como `@tanstack/react-virtual` ou `react-window` para pintar no DOM apenas os itens visíveis na viewport.

### Prefetch de Rotas
Adicione gatilhos de pré-carregamento (prefetch) de dados em links de navegação de alta frequência durante o evento de hover do cursor (`onMouseEnter`), antecipando a busca de dados antes do clique do usuário.

```typescript
<Link
  to={`/carros/${id}`}
  onMouseEnter={() => prefetchVeiculo(id)}
>
  Ver Detalhes
</Link>
```

---

## 3. Diretrizes de Segurança

### Prevenção a Ataques XSS
Nunca construa marcações HTML interpolando strings brutas enviadas pelo usuário. O React realiza o escape automático de strings passadas no corpo do JSX, mitigando injeções de script. Evite o uso da propriedade `dangerouslySetInnerHTML`.

### Armazenamento Seguro de Sessão
Nunca armazene tokens de autenticação persistentes (como senhas, segredos ou tokens JWT) no `localStorage` do navegador, visto que este é vulnerável a leitura de scripts maliciosos de terceiros (XSS). Prefira a gestão baseada em cookies seguros com a diretiva `HttpOnly` gerenciados pelo cliente do Supabase, ou armazene dados temporários de sessão no `sessionStorage`.

### Validação do Servidor como Fonte da Verdade
Qualquer regra implementada no frontend pode ser contornada por usuários maliciosos modificando o código executado no cliente. Por isso, a lógica de validação de negócios, validações de data e checagens financeiras devem ser reforçadas nas Edge Functions e nas restrições de integridade do banco de dados no Supabase.

### Logs de Console Apenas em Ambiente de Desenvolvimento
Não exiba informações sensíveis de payloads ou mensagens internas de debug no console em ambiente de produção. Utilize checagens com variáveis de ambiente para desativar logs:

```typescript
if (import.meta.env.DEV) {
  console.log('Dados de Depuração:', payload);
}
```

### Content Security Policy (CSP)
Configure cabeçalhos HTTP de Content Security Policy no servidor de hospedagem para delimitar a origem permitida de scripts, conexões assíncronas (como conexões com o endpoint do Supabase), carregamento de estilos e fontes de terceiros.
