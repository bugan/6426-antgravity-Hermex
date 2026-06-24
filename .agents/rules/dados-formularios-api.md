---
trigger: always_on
glob:
description: Regras de Formulários, Validação e API
---

# Regras de Formulários, Validação e API

Este documento estabelece as especificações para estruturação de formulários, validação de inputs (no cliente e no servidor) e gerenciamento de chamadas e respostas de API com o Supabase no projeto Hermex.

## 1. Formulários e Validação

### Validação em Ambas as Pontas (Dupla Validação)
Toda entrada de dados do usuário deve ser validada tanto no lado do cliente (para fornecer feedback visual instantâneo e uma melhor Experiência do Usuário - UX) quanto no lado do servidor/banco de dados (Edge Functions e Postgres constraints/triggers, para garantir a segurança e integridade do negócio). Nunca confie exclusivamente na validação do frontend.

### Exibição de Mensagens de Erro por Campo
Não utilize alertas globais, modais genéricos ou pop-ups de erro para reportar inconsistências em formulários. Exiba a mensagem de erro específica imediatamente abaixo do campo que gerou o erro, demarcando a borda do input com a cor de feedback negativo do design system.

```typescript
<TextField
  label="CPF"
  value={cpf}
  onChange={handleCpfChange}
  error={errors.cpf}       // Renderiza a mensagem abaixo do campo se existir
  aria-invalid={!!errors.cpf}
/>
```

### Acessibilidade em Validações (Atributos ARIA)
Os campos com erro de validação devem sinalizar para leitores de tela e tecnologias assistivas que seu valor é inválido. Utilize as propriedades `aria-invalid` e `aria-describedby` mapeadas para o id da mensagem de feedback.

```typescript
<input
  id="cpf-field"
  aria-invalid={!!error}
  aria-describedby={error ? 'cpf-error-msg' : undefined}
/>
{error && (
  <span id="cpf-error-msg" role="alert" className="text-feedback-negative">
    {error}
  </span>
)}
```

### Desativação de Botão de Submissão (Submit Loading)
Sempre desabilite o botão de submissão do formulário enquanto o processamento assíncrono estiver ativo (`submitting`), e forneça uma indicação visual de progresso (spinner ou alteração do texto do botão) para evitar cliques repetidos e requisições duplicadas.

```typescript
<Button
  type="submit"
  disabled={status === 'submitting'}
>
  {status === 'submitting' ? 'Aguarde...' : 'Reservar Veículo'}
</Button>
```

### Idempotência Obrigatória para Ações Críticas
Operações transacionais e de escrita crítica (como criação de locações) devem utilizar um mecanismo de proteção de idempotência. O frontend deve gerar um `Idempotency-Key` único (geralmente um UUID) e persisti-lo no `sessionStorage` antes de realizar o envio. Em caso de falha de conexão (Timeout/5xx), a mesma chave deve ser reutilizada em novas tentativas de envio para evitar que o servidor processe a reserva em duplicidade.

---

## 2. Comunicação com a API

### Centralização em Camada de Serviços
Nenhum componente React ou Hook customizado deve chamar diretamente o cliente do Supabase (`supabase.from(...)`) ou fazer requisições HTTP (`fetch`). Toda comunicação com servidores e bancos de dados deve ser declarada como funções puras de acesso a dados dentro do diretório `src/services/`.

```typescript
// ✅ Correto (O Hook consome o serviço puro)
function useVeiculos(filtros) {
  useEffect(() => {
    fetchVeiculos(filtros).then(setVeiculos);
  }, [filtros]);
}

// ❌ Incorreto (Lógica de API acoplada diretamente no ciclo de vida do componente)
useEffect(() => {
  supabase.from('veiculos').select('*').then(...);
}, []);
```

### Tipagem Forte de Respostas da API
Evite retornos sem tipo definido. Sempre configure e force a tipagem das respostas utilizando o parâmetro de tipo genérico do cliente do Supabase.

```typescript
const { data, error } = await supabase
  .from('veiculos')
  .select('*')
  .returns<Veiculo[]>();
```

### Tratamento Obrigatório de Estados
Qualquer requisição de dados assíncrona deve prever e renderizar componentes específicos para tratar os 4 estados principais da operação:
1. **Loading (Carregando):** Exibir esqueletos de carregamento (Skeletons) ou spinners adequados.
2. **Error (Erro):** Exibir telas de aviso amigáveis com botões de retentativa se o erro for recuperável.
3. **Empty (Vazio):** Renderizar estado de lista vazia explicativa quando não houver registros retornados.
4. **Data (Sucesso):** Renderizar a lista de componentes com os dados populados.

```typescript
if (loading) return <Spinner />;
if (error) return <ErrorMessage message={error} />;
if (veiculos.length === 0) return <EmptyState />;
return <VehicleGrid veiculos={veiculos} />;
```

### Ofuscação de Detalhes Técnicos de Erro
Nunca exiba mensagens técnicas, traces de banco de dados ou detalhes internos de erros (como constraints quebradas de chave primária) diretamente para o usuário final. Mapeie os códigos de erro recebidos da API para mensagens de texto amigáveis em português (`pt-BR`).

```typescript
const USER_MESSAGES: Record<ReserveCarErrorCode, string> = {
  CAR_UNAVAILABLE: 'Este veículo não está disponível para o período selecionado.',
  UNAUTHORIZED: 'Sua sessão expirou. Por favor, faça login novamente.',
  SERVER_ERROR: 'Ocorreu um erro no servidor. Tente novamente em alguns instantes.',
};
```
