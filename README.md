# AteliêFlow — Gestão de Facção de Costura (v1.2)

Sistema web responsivo (Mobile First) desenvolvido com **Vue 3**, **TypeScript**, **Pinia**, **Vue Router**, **PrimeVue**, **Chart.js**, **html-to-image** e **Vite** para controle operacional e financeiro de facções de costura.

> Escopo atual: **somente frontend**. Persistência local com `LocalStorage`. Sem backend, banco, API ou multiusuário.

## Como Executar
```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # vue-tsc --noEmit + vite build
```

## Login provisório (.env)
Crie um arquivo `.env` na raiz (copie `.env.example`):

```env
VITE_APP_USERNAME=admin
VITE_APP_PASSWORD=sua_senha_aqui
```

- Usuário inicial sugerido: `admin`.
- A senha é definida pelo administrador; senha incorreta exibe erro.
- Botão para mostrar/ocultar senha.
- Logout disponível no menu e em Configurações.
- Sessão persistida em `LocalStorage` (**a senha nunca é armazenada**) e rotas internas protegidas por Navigation Guard.
- **Aviso:** variáveis `VITE_*` são incorporadas ao bundle do navegador. Este login é apenas um bloqueio visual provisório, **não é segurança real**. A estrutura (`IAuthService`) está pronta para futura substituição por backend/JWT.

## Funcionalidades
- **Ciclo de Vida dos Lotes** (`IN_PROGRESS` / `COMPLETED`): novos lotes iniciam "Em andamento"; ação **Concluir lote** com confirmação; datas de início/conclusão.
- **Dashboard (mês atual + acumulado)**:
  - Resumo Financeiro: Faturamento acumulado · Faturamento do mês · Despesas do mês · Saldo do mês.
  - Indicadores de produção.
  - **4 gráficos somente com dados do mês atual** (Chart.js, responsivos):
    1. Faturamento diário (R$).
    2. Lotes registrados por dia.
    3. Produção por categoria (Masculino/Feminino/Unissex) — rosca.
    4. Produção por tamanho (tamanhos dinâmicos) — barras.
  - Dados calculados de registros reais, atualizados ao registrar/editar/concluir/excluir; mensagem amigável sem dados.
- **Registrar Lote — grade dinâmica**:
  - `BatchSize { tamanho: string; quantidade: number }[]`.
  - Aceita tamanhos numéricos, alfabéticos e infantis; qualquer identificação; quantidade por tamanho; ilimitado.
  - Adicionar / remover / editar quantidade; bloqueio de tamanho vazio, quantidade negativa/zero e duplicidade.
  - `totalPieces` = soma; `totalValue` = `totalPieces × valorUnitario`.
  - **Data** com `DatePicker` PrimeVue: calendário pelo ícone + digitação manual `DD/MM/AAAA`, validação de datas inexistentes, data atual inicial, sem problema de fuso (armazenado como `YYYY-MM-DD` local).
  - Compatibilidade com lotes antigos (grade fixa PP/P/M/G/GG/XG/EXG) com migração automática, sem perder dados.
- **Saídas de Caixa (3 seções)**:
  1. Resumo do mês (total gasto + quantidade).
  2. Registrar saída (descrição, valor, categoria, data; validação; mensagens).
  3. Histórico de despesas (filtro por mês/ano; total do período; excluir com confirmação).
- **Histórico de Lotes**: filtros status/mês/ano/busca; resumo; **exportação PNG** (`html-to-image`) e **CSV**; grade incluída.
- **Aparência**: tema escuro (padrão) + claro; **roxo** como cor de destaque + presets; responsivo mobile-first; navegação inferior mobile + sidebar desktop; sem rolagem horizontal.
- **Dados**: `LocalStorage`, chaves `ateliefact_*`; migração transparente; "Apagar" em Configurações.

## Estrutura
```
src/
  pages/        DashboardPage RegisterBatchPage HistoryPage CashOutflowsPage SettingsPage LoginPage
  components/   AppNavigation KpiCard BatchCard DashboardCharts SizeGridEditor AppDateField
                ExpenseForm ExpenseCard ConfirmModal MonthlyStatement
  stores/       useAuthStore useBatchStore useExpenseStore useSettingsStore
  services/     authService storageService csvExportService pngExportService
  domain/       batchDomain expenseDomain dashboardDomain
  types/ utils/ router/
```

## Preservação de dados
Lotes e despesas antigos continuam legíveis; a grade fixa é convertida para `BatchSize[]` sem remover informações. Não há dados mockados.
