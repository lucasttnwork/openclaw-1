# DECISIONS.md - Arquitetura Decisões e Trade-offs

## Decisões Tomadas durante o Planejamento

### D1: Por que React Router v6.4+ e não Next.js Pages Router?

**Context:** Precisávamos de algo mais leve que Next.js App Router, mas com SSR-like.

**Opções consideradas:**
1. Next.js Pages Router (legacy) - não recomendado, em depreciação
2. React Router v6.4+ - suporte a loaders/actions, amplamente usado
3. Remix - muito similar a Next.js App Router, mas open-source
4. TanStack Router - novo, mas em beta

**Decisão:** React Router v6.4+

**Razões:**
- Mais leve que Next.js (sem bundle de server runtime ~80KB)
- Loaders fornecem server-side data fetching no routing level
- Comunidade madura, fácil de encontrar ajuda
- Fácil integração com Vite

**Trade-offs:**
- Menos integrado com código do que Next.js (precisa configurar manualmente)
- Menos features prontas (forms, mutations) → usar React Router actions
- SEO metadata mais manual (usar `react-helmet-async`)

---

### D2: Por que Express backend separado?

**Context:** Next.js API Routes estavam no mesmo projeto. Separamos para ter mais controle.

**Opções consideradas:**
1. Manter API no Next.js (serverless functions) - mais simples inicialmente
2. Separar em Express monolith - mais controle, deploy independente
3. Separar em microserviços - complexidade desnecessária agora

**Decisão:** Separar API em Express (server/) - **opcional** (pode-se manter serverless se usar Vercel)

**Razões:**
- Permite rodar frontend em CDN estático + API em container
- Facilita testes locais (Express rodando em :4000, proxy no Vite)
- Permite futuramente escalar API independentemente
- Mais fácil de portar para outras clouds

**Trade-offs:**
- Deploy mais complexo (2 serviços vs 1)
- Overhead de rede entre frontend e API (minimo, mesma origem)
- Precisa configurar CORS/proxy

**Mitigação:** Se usar Vercel, reverter para serverless functions (manter estrutura de `server/` mas adaptar para Vercel handler)

---

### D3: Por que Vite e não Turbopack?

**Context:** Next.js内部 usa Turbopack (Rust-based). Queríamos builder novo.

**Opções consideradas:**
1. Vite (esbuild + Rollup)
2. Turbopack (`next dev` com `--turbo` ou standalone)
3. Webpack (legacy)

**Decisão:** Vite

**Razões:**
- Mais estável, maturidade (Vite 5+)
- Mais plugins disponíveis
- Suporte a TypeScript/Jest/Vitest nativo
- HMR extremamente rápido
- Fácil integração com React Router

**Trade-offs:**
- Perde-se otimizações específicas do Next.js (image optimization)
- Não tem integração com SSG/SSR (mas não precisamos full SSR)
- Precisa configurar alias/proxy manualmente

---

### D4: SSR Parcial vs Full SSR

**Context:** Next.js App Router faz Server Components e streaming. Precisamos?

**Análise:**
- Dashboard: dados dinâmicos, SEO pouco crítico → SSR parcial (loader) ok
- Onboarding: estático, SEO irrelevante → client-side ok
- Squad page: dinâmico, SEO talvez importante → loader ok, mas full SSR melhoraria TTFB

**Decisão:** SSR Parcial via React Router loaders (server-side no routing)

**Razões:**
- Suficiente para a maioria das páginas
- Não complexidade full SSR (React 18 suspense streaming)
- Mantém bundle leve (não envia React server runtime)

**Trade-offs:**
- Perde-se streaming de HTML incremental (Next.js streaming)
- TTFB pode ser maior se loader lento (mas dados em JSON, não HTML streaming)

**Plano B:** Se SEO crítico, implementar full SSR com React Router v7 (em preview) ou custom Express render com `renderToString`.

---

### D5: Data Fetching Strategy: Loaders vs React Query

**Context:** Como gerenciar state de server data?

**Opções:**
1. Loaders do React Router (server-side on navigation)
2. React Query / TanStack Query (client-side fetch + cache)
3. SWR
4. Apollo GraphQL (overkill)

**Decisão:** Loaders para inicial, React Query opcional para client-side mutations polling.

**Razões:**
- Loaders nativos do React Router, sem dependência extra
- Server-side execution no routing (melhor SEO/TTFB)
- Simples para dados que mudam com navegação

**Trade-offs:**
- Loaders rodam apenas na navegação (não em refetch manual sem `useRevalidator`)
- Cache mais manual (context/react state)
- React Query poderia give better caching background refetch

**Mitigação:** Se necessário, adicionar React Query depois. Por ora, loaders + realtime subscriptions suficientes.

---

### D6: Supabase Integration: Direto no Cliente vs API Proxy

**Context:** Frontend acessa Supabase direto (via RLS) ou através da nossa API?

**Opções:**
1. Frontend → Supabase direto (usando RLS) - mais simples, menos latência
2. Frontend → Nossa API → Supabase (service role) - mais seguro, centralizado

**Decisão:** Frontend → Supabase direto (com RLS)

**Razões:**
- Menor latência (chamada direta ao Supabase CDN)
- menos código no nosso backend
- Supabase RLS é robusto o suficiente
- Permite realtime subscriptions diretas (via `supabase-js`)

**Trade-offs:**
- Exposição de políticas RLS (mas são apenas quem pode acessar o que, não segredo)
- Menos audit trail (mas Supabase tem logs)
- Necessário RLS bem configurado

**Mitigação:** Manter service role no backend para operações admin que não devem ser expostas ao cliente.

---

### D7: Estilização: Tailwind vs CSS Modules

**Context:** Já usávamos Tailwind no Next.js. Manter.

**Decisão:** Tailwind CSS

**Razões:** Já configurado, time familiar, rápido desenvolvimento

**Trade-offs:** Bundle size de purgecss pode gerar classes dinâmicas (mas Tailwind JIT cuida)

---

### D8: TypeScript ou JavaScript?

**Context:** Next.js projeto usava TypeScript?

**Decisão:** Manter TypeScript se já usado, caso contráso JavaScript.

**Razões:** TypeScript previne erros, melhora DX. Não obrigatório se time pequeno.

**Ação:** Verificar `tsconfig.json` existente. Se não houver, iniciar com JavaScript e migrar depois.

---

### D9: Lazy Loading Strategy

**Context:** Como reduzir bundle inicial?

**Decisão:** Lazy load rotas inteiras (React Router) + heavy components (charts, AI panel) com `React.lazy()`.

**Razões:**
- Automático com React Router (cada rota é chunk separado)
- Reduz initial bundle para apenas dashboard (principais) e layout
- Onboarding, Squad Detail, Settings carregam sob demanda

**Implementation:**
```js
// router.jsx já faz code splitting automático para cada rota
```

Para componentes específicos dentro de uma página:
```js
const StatsPanel = lazy(() => import('../components/dashboard/StatsPanel'));
```

---

### D10: Bundle Size vs Features

**Context:** Quanto bundle é aceitável?

**Targets:**
- Initial load: <300KB gzip
- Full loaded: <500KB gzip

**Features que devem entrar no initial bundle:**
- Layout (Header, Sidebar)
- Dashboard (TaskBoard)
- Auth hooks

**Features lazy-load:**
- Onboarding (rota separada)
- AI Suggestions (sidebar panel)
- StatsPanel (pode ser lazy se muito pesado)

**Bundle analysis:** `rollup-plugin-visualizer` ou `@vitest/browser` vite plugin

---

## Trade-offs Overview

| Decisão | Benefício | Custo |
|---------|-----------|-------|
| React Router v6.4+ | Leveza, controle explícito | Perde integração do Next.js |
| Express separado | Controle deploy, escalabilidade | +1 serviço para gerenciar |
| Vite | Build rápido, HMR rápido | Configuração manual |
| SSR parcial | Suficiente para SEO básico | Não tem streaming/ISR |
| Cliente → Supabase direto | Latência baixa, simples | Confia 100% em RLS |
| Loaders vs React Query | Menos deps, server-side | Cache limitado |

---

## Riscos Mitigados por Decisões

| Risco | Mitigação por Decisão |
|-------|----------------------|
| Bundle size grande | Vite + code splitting + lazy loading |
| API coupling (frontend-backend) | Express separado com proxy bem configurado |
| SSR insufficiency | Loaders fornecem TTFB aceitável; se não, implementar full SSR depois |
| Realtime complexity | Supabase JS client suporta nativo, sem passar por API |
| Migration bugs | Testes E2E从头写, smoke test cada feature |

---

## Decisões Pendentes

1. **Full SSR depois?** Avaliar após MVP. Se SEO crítico, migrar para React Router v7 server-side rendering (ou Remix).
2. **React Query?** Se cache/background refetch se tornar necessity, adicionar.
3. **PWA?** Se offline mode for required, Service Worker + Workbox.
4. **Mobile app?** React Native + code sharing possível (lógica de hooks compartilhada).

---

## Lições Aprendidas (a preencher após migração)

*Space para retrospectiva:*

1. ...
2. ...
3. ...

---

*Atualizado: 2025-02-14*
