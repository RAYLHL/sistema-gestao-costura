# AteliêFlow — Gestão de Facção de Costura (v1.1)

Sistema web responsivo (Mobile First) desenvolvido com **Vue 3**, **TypeScript**, **Pinia**, **PrimeVue**, **Chart.js** e **html-to-image** para controle operacional e financeiro completo de facções de costura.

## Funcionalidades Implementadas
- **Autenticação e Proteção de Rotas**: Tela de login (`/login`) com persistência de sessão no `LocalStorage`, guardas de navegação no Vue Router e logout.
  - Usuário padrão: `admin`
  - Senha padrão: `admin123`
- **Ciclo de Vida dos Lotes (`IN_PROGRESS` / `COMPLETED`)**:
  - Novos lotes iniciam como `Em andamento` com data/hora de início registrada.
  - Ação **Concluir lote** com modal de confirmação e gravação automática da data/hora de conclusão.
  - Migração transparente de lotes legados salvos anteriormente no `LocalStorage`.
- **Dashboard Analítico & Resumo Financeiro Consolidado**:
  - Comparativo de **Faturamento registrado − Despesas = Saldo** (Acumulado e Mês Atual).
  - Indicadores de produção e 4 gráficos dinâmicos em Chart.js.
- **Histórico de Lotes & Exportação PNG**:
  - Filtros por status, mês, ano e busca textual.
  - Exportação de extrato mensal de produção em **PNG** de alta resolução (`html-to-image`) e exportação **CSV**.
- **Módulo de Saídas de Caixa**:
  - Cadastro e extrato de despesas (Tecidos, Linhas, Aviamentos, Manutenção, Outros).
  - Dashboard dedicado de gastos com indicadores, gráficos e resumo mensal clicável.

## Como Executar
```bash
npm install
npm run dev
```
