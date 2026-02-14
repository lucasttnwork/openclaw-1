# Arquitetura de Migração: Next.js 15 → React Puro

## 1. Visão Geral da Migração

**Origem:** Next.js 15 (App Router, Server Components, Middleware) + Supabase + Vercel AI SDK  
**Destino:** React 18+ puro + Vite/Turbopack + React Router + Supabase + Vercel AI SDK  
**Motivação:** Maior controle de bundle, menor complexidade,性能 mais previsível, menor overhead do Next.js.

---

## 2. Mapeamento de Componentes Next.js → React Puro

### 2.1 Roteamento (App Router → React Router v6+)

| Next.js Feature | React Puro Equivalent | Observações |
|----------------|----------------------|-------------|
| `app/` directory + `page.tsx` | `src/pages/` com React Router + `createBrowserRouter` | Estrutura de pastas plana ou agrupada |
| `layout.tsx` (Server Component) | `Layout.jsx` (client) + `Outlet` | React Router v6.4+ suporta rotas aninhadas |
| `loading.tsx` | `Suspense` + `React.lazy` em rotas | Navegação com loading indicators |
| `error.tsx` | `ErrorBoundary` + rota `errorElement` | Error boundary por rota |
| `route.ts` API Routes | API Routes em `src/api/` (Express/Fastify) | Separar backend do frontend |
| `middleware.ts` | Middleware no servidor de API / Service Worker | Nem todas as funcionalidades migram diretamente |

### 2.2 Server Components → Client Components + Data Fetching

**Estratégia:**
- Next.js Server Components → **React client components** + hooks customizados (`useFetch`, `useSupabase`)
- Server-side rendering (SSR) manuais via **loaders** do React Router v6.4+
- Static generation (SSG) via **build-time data fetching** nos loaders

**Exemplo Next.js:**
```tsx
// app/page.tsx (Server Component)
export default async function Page() {
  const data = await supabase.from('tasks').select();
  return <Dashboard data={data} />;
}
```

**React Puro equivalente:**
```tsx
// src/pages/Dashboard.jsx
import { useLoaderData } from 'react-router-dom';

export async function loader({ request }) {
  const { data } = await supabase.from('tasks').select();
  return data;
}

export default function Dashboard() {
  const data = useLoaderData();
  return <DashboardView data={data} />;
}
```

### 2.3 Vercel AI SDK

- **Streaming de LLM:** Vercel AI SDK é independente de framework. Pode ser usado normalmente.
- `streamText`, `generateText` funcionam no cliente ou no servidor de API.
- Componentes UI como `useChat`, `useCompletion` continuam válidos (client-side hooks).

### 2.4 Supabase Realtime

- Funciona independente do framework.
- Cliente `createClient` e `channel.subscribe()` permanecem iguais.
- Integração com hooks customizados (`useRealtime`) para components.

---

## 3. Estrutura de Projeto com Vite

```
mission-control/
├── src/
│   ├── components/
│   │   ├── common/       # Botões, inputs, cards (reutilizáveis)
│   │   ├── dashboard/    # Componentes do dashboard
│   │   ├── layout/       # Header, Sidebar, Navigation
│   │   ├── onboarding/   # Wizard steps
│   │   └── squad/        # Squad coordination components
│   ├── features/         # Feature modules (co-located)
│   ├── hooks/            # useSupabase, useRealtime, useAuth
│   ├── lib/              # Utilitários, API clients
│   ├── pages/            # Rotas (React Router)
│   │   ├── Dashboard.jsx
│   │   ├── Onboarding/
│   │   ├── Squad/
│   │   ├── Settings.jsx
│   │   └── index.jsx     # Entry point das rotas
│   ├── routes/           # Configuração de rotas (router.js)
│   └── utils/
├── public/               # Assets estáticos
├── server/               # API backend (opcional, se separado)
│   ├── routes/
│   └── index.js
├── .env.example
├── index.html
├── vite.config.js
├── package.json
├── tsconfig.json (se TypeScript)
└── README.md
```

---

## 4. Configuração do Vite

### `vite.config.js`

```js
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'path';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src'),
    },
  },
  server: {
    port: 3000,
    proxy: {
      // Proxy para Supabase ou API local durante desenvolvimento
      '/api': 'http://localhost:4000',
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom', 'react-router-dom'],
          supabase: ['@supabase/supabase-js'],
          'ai-sdk': ['ai'],
        },
      },
    },
  },
});
```

---

## 5. Estratégia de Roteamento (React Router v6.4+)

### 5.1 Configuração Principal

```jsx
// src/routes/router.jsx
import { createBrowserRouter } from 'react-router-dom';
import Layout from '../components/layout/Layout';
import Dashboard from '../pages/Dashboard';
import Onboarding from '../pages/Onboarding';
import Squad from '../pages/Squad';
import Settings from '../pages/Settings';
import ErrorPage from '../components/common/ErrorPage';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />,
    errorElement: <ErrorPage />,
    children: [
      {
        index: true,
        element: <Dashboard />,
      },
      {
        path: 'onboarding',
        element: <Onboarding />,
      },
      {
        path: 'squad/:id',
        element: <Squad />,
      },
      {
        path: 'settings',
        element: <Settings />,
      },
    ],
  },
]);
```

### 5.2 Loaders para SSR Parcial

```jsx
// Dashboard com SSR no cliente (similar a Next.js Server Component)
export async function loader({ request }) {
  // Fetch data no servidor (Node.js) durante navegação
  const url = new URL(request.url);
  const searchParams = new URLSearchParams(url.search);
  const filters = Object.fromEntries(searchParams.entries());

  const { data: tasks } = await supabase
    .from('tasks')
    .select('*')
    .eq('status', filters.status || 'pending');

  return { tasks, filters };
}

export default function Dashboard() {
  const { tasks, filters } = useLoaderData();
  return <DashboardContent tasks={tasks} filters={filters} />;
}
```

### 5.3 Lazy Loading de Rotas

```jsx
// src/pages/index.jsx
import { Suspense, lazy } from 'react';

const Dashboard = lazy(() => import('./Dashboard'));
const Onboarding = lazy(() => import('./Onboarding'));
const Squad = lazy(() => import('./Squad'));

// No router, cada rota já é carregada sob demanda.
```

---

## 6. Considerações SSR/SSG

### 6.1 Page Types Analysis

| Página | requisito | Estratégia |
|--------|-----------|------------|
| **Dashboard** | SSR (dados atualizados) | Loader com `useLoaderData()` (server-side no routing) |
| **Onboarding** | SSG (não muda frequentemente) | Build-time data fetch ou cliente estático |
| **Squad Detail** | SSR + Realtime | Loader + Realtime subscription |
| **Settings** | Client-side (estado local) | Sem SSR necessário |
| **Login/Signup** | Client-side | Sem SSR |

### 6.2 Implementando SSR no React Router

React Router v6.4+ suporta `loader` executado no servidor quando usando adaptador de servidor:

- **Desenvolvimento:** Vite Dev Server (client-only por padrão, mas pode rodar SSR com @vitejs/plugin-react-ssr)
- **Produção:** Usar **React Router DOM** com SSR via `react-router-dom/server` (nova API v7) ou custom Express/Fastify server.

**Server com Express + React Router:**

```js
// server/index.js
import express from 'express';
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom/server';
import { router } from '../src/routes/router.jsx';
import { createRequestContext } from '../src/lib/ssr-context.js';

const server = express();

server.use(express.json());

server.get('*', async (req, res) => {
  const context = createRequestContext(req);

  const element = await router.render({
    request: req,
    context,
  });

  const html = renderToString(element);

  res.send(`
    <!DOCTYPE html>
    <html>
      <head>
        <title>Mission Control</title>
      </head>
      <body>
        <div id="root">${html}</div>
        <script src="/client.js"></script>
      </body>
    </html>
  `);
});

server.listen(4000);
```

---

## 7. Breaking Changes e Migração Passo-a-Passo

### 7.1 Breaking Changes Principais

1. **App Router removido:** Todo roteamento migra para React Router.
2. **Server Components desativados:** Todos os components agora rodam no cliente (a não ser que SSR manual via loaders).
3. **Middleware Next.js removido:** Necessário reimplementar lógica de middleware na API ou service worker.
4. **CSS Modules/SCSU:** Se usando Next.js built-in CSS, migrar para PostCSS ou Vite plugins.
5. **Images/Assets:** Otimização automática de imagens do Next.js removida → usar sharp ou similar na API ou otimização build-time.
6. **API Routes:** Rotas de API separadas em servidor próprio (Express/Fastify) ou Vite plugin para server-side func.
7. **Environment Variables:** `NEXT_PUBLIC_*` prefix removido → usar `import.meta.env.VITE_*` no Vite.
8. **TypeScript config:** `tsconfig.json` ajustado para React + Vite.

### 7.2 Timeline de Migração (Estimado)

| Fase | Atividades | Duração Estimada |
|------|------------|------------------|
| **Fase 1: Setup Inicial** | Criar projeto Vite, instalar dependências, configurar React Router, aliases | 1-2 dias |
| **Fase 2: Estrutura Base** | Criar Layout, components comuns, ErrorBoundary, páginas estáticas | 2-3 dias |
| **Fase 3: Migração de Páginas** | Converter cada página: Dashboard, Onboarding, Squad → React Router + loaders | 4-7 dias |
| **Fase 4: API Routes** | Reimplementar rotas de API (auth, tasks, squad) em Express/Fastify | 3-5 dias |
| **Fase 5: Realtime & AI SDK** | Testar integração Supabase Realtime e Vercel AI SDK (mesma API) | 1-2 dias |
| **Fase 6: SSR e SEO** | Implementar SSR completo, sitemap, metadata (se necessário) | 2-3 dias |
| **Fase 7: Testes e Optimizações** | Code splitting, lazy loading, bundle analysis, testes manuais | 2-4 dias |
| **Fase 8: Deploy & Rollout** | Configurar Vercel/Railway/Docker, rollout gradual, monitoramento | 2-3 dias |
| **Total** | | **17-27 dias** (3-5 semanas) |

### 7.3 Checklist de Migração Passo-a-Passo

#### Pré-migração
- [ ] Backup código Next.js (branch `nextjs-migration-backup`)
- [ ] Documentar rotas e components existentes
- [ ] Listar environment variables atualizadas
- [ ] Testar integração Supabase e AI SDK em sandbox

#### Fase 1-2 (Setup e Estrutura)
- [ ] Criar projeto Vite: `npm create vite@latest mission-control -- --template react-ts` (ou js)
- [ ] Instalar dependências: `react-router-dom`, `@supabase/supabase-js`, `ai`, `lucide-react` (icons)
- [ ] Configurar `vite.config.js` com aliases, proxy, build chunks
- [ ] Criar estrutura de pastas (`src/pages`, `src/components`, `src/hooks`, `src/lib`)
- [ ] Configurar `router.js` com rotas base + Layout

#### Fase 3 (Páginas)
- [ ] Converter `app/layout.tsx` → `src/components/layout/Layout.jsx`
- [ ] Converter `app/page.tsx` (Dashboard) → `src/pages/Dashboard.jsx` com loader
- [ ] Converter `app/onboarding/page.tsx` → `src/pages/Onboarding/` (static ou lazy)
- [ ] Converter `app/squad/[id]/page.tsx` → `src/pages/Squad/Squad.jsx` com param rota
- [ ] Converter `app/settings/page.tsx` → `src/pages/Settings.jsx`
- [ ] Implementar `ErrorBoundary` global + `errorElement` por rota

#### Fase 4 (API)
- [ ] Criar `server/index.js` (Express)
- [ ] Mover lógica de `app/api/*/route.ts` para `server/routes/*.js`
- [ ] Implementar middleware: CORS, auth (Supabase JWT verification)
- [ ] Manter integridade de endpoints (frontend chama `/api/*` -> proxy para servidor)

#### Fase 5 (Integrações)
- [ ] Testar Supabase client: `src/lib/supabase.js`
- [ ] Testar Realtime: hook `useRealtime(table, callback)`
- [ ] Testar Vercel AI SDK: `streamText` e componentes UI
- [ ] Migrar tratamento de erros e loading states

#### Fase 6 (SSR)
- [ ] Configurar Express server com `react-router-dom/server`
- [ ] Adjustar loaders para rodar no servidor
- [ ] Testar SEO: metadata, title, description
- [ ] Implementar sitemap.xml (se necessário)

#### Fase 7 (Optimizações)
- [ ] Analisar bundle: `npm run build` + `rollup visualizer`
- [ ] Implementar lazy loading de rotas e componentes pesados
- [ ] Testar code splitting (vendor chunks)
- [ ] Performance audit (Lighthouse)

#### Fase 8 (Deploy)
- [ ] Configurar produção: server build (`node server/index.js` ou Docker)
- [ ] Configurar Vercel (serverless functions) ou Railway (Express)
- [ ] Variáveis de ambiente (`.env.production`)
- [ ] Rollout A/B ou blue-green se crítico

---

## 8. Riscos e Mitigações

| Risco | Probabilidade | Impacto | Mitigação |
|-------|---------------|---------|-----------|
| SSR incompleto (SEO quebrado) | Média | Alta | Testar com crawlers antes do deploy |
| Realtime com SSR hybrid | Baixa | Média | Usar `useEffect` para Realtime apenas no cliente |
| Bundle size maior que Next.js | Alta | Média | Code splitting, lazy loading, vendor chunks |
| Bugs em data fetching (loaders) | Alta | Alta | Testes unitários de loaders, mock de Supabase |
| API latency (proxy overhead) | Média | Baixa | Cache no servidor, CDN |
| Deploy complexo (2 serviços) | Média | Alta | Dockerizar ou usar plataforma all-in-one (Vercel serverless) |

---

## 9. Decisões Técnicas Chave

1. **React Router v6.4+** em vez de Next.js App Router:
   - Suporte nativo a loaders (SSR-like)
   - Estrutura mais simples e flexível
   - Comunidade madura

2. **Vite** em vez de Turbopack:
   - Mais estável, mais plugins
   - Suporte a TypeScript/Jest/Vitest
   - Hot reload rápido o suficiente

3. **API separada** (Express) ou serverless:
   - Se deploy em Vercel: usar serverless functions (ainda pode ter `api/` separado)
   - Se deploy em Railway/Render: monorepo ou Docker com serviço único rodando Express + Vite static build

4. **SSR parcial via React Router loaders**:
   - Não full SSR como Next.js, mas server-side data fetching no routing
   - Melhor bundle size, controle explícito

5. **Manter Supabase + AI SDK**:
   - Sem mudanças, ambas são framework-agnostic

---

## 10. Exemplo de Implementação Completa (Trechos)

### 10.1 Hook `useSupabase.js`

```js
import { createClient } from '@supabase/supabase-js';
import { useEffect, useState } from 'react';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnon = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnon);

export function useAuth() {
  const [session, setSession] = useState(null);
  const [user, setUser] = useState(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setSession(session);
        setUser(session?.user ?? null);
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  return { session, user };
}
```

### 10.2 Hook `useRealtime.js`

```js
import { useEffect, useState, useCallback } from 'react';
import { supabase } from './useSupabase';

export function useRealtime(table, callback) {
  const [channel, setChannel] = useState(null);

  useEffect(() => {
    const ch = supabase
      .channel(`realtime:${table}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table },
        callback
      )
      .subscribe();

    setChannel(ch);

    return () => {
      supabase.removeChannel(ch);
    };
  }, [table, callback]);

  return channel;
}
```

---

## 11. Atualizações nos Documentos do Projeto

### 11.1 PRD.md (novo)

Deve ser atualizado com:
- **New Stack**: React 18+, Vite, React Router, Express (API), Supabase, Vercel AI SDK
- **Performance Goals**: Bundle size < 500KB (gzip), FCP < 1.5s
- **Scalability**: Stateless frontend, separate API service
- **Deployment**: Vercel (static + serverless) ou Railway (monolith)

### 11.2 SPECS.md (novo)

Deve conter:
- **Architecture Diagram**: React App (Vite) → React Router → API (Express) → Supabase
- **Component Tree**: same as before but without Next.js specifics
- **API Contracts**: OpenAPI spec for Express endpoints (moved from Next.js route handlers)
- **Realtime Schema**: Same Supabase Realtime subscriptions

### 11.3 FEATURES.md (atualizado)

Lista de features permanece mesma, mas ajustar:
- **Infrastructure**: Remove "Next.js App Router", add "React Router loaders"
- **Onboarding**: Se era SSG, agora pode ser route-based code splitting
- **Squad Realtime**: Same Supabase logic, just moved to hooks

---

## 12. Pull Request Conceitual (Resumo)

**Title:** `feat: migrate from Next.js 15 to React + Vite + React Router`

**Description:**
- Replace Next.js App Router with React Router v6.4+
- Move from Server Components to client components with loaders
- Separate API routes into Express server (or serverless)
- Maintain Supabase Realtime and Vercel AI SDK integration
- Improve bundle size and developer experience with Vite

**Changes:**
- `vite.config.js`: New
- `src/router.jsx`: React Router config
- `src/pages/`: All pages migrated from `app/`
- `server/`: New Express API
- `src/hooks/`: useSupabase, useRealtime, useAuth
- Remove: `next.config.js`, `app/`, `middleware.ts`

**Breaking Changes:**
- Environment variables renamed (`NEXT_PUBLIC_` → `VITE_`)
- API endpoints moved (may need to update CORS/proxy)
- SSR behavior changed (partial vs full)

---

## 13. Conclusão

A migração é **viável e benéfica** para maior controle de bundle e simplicidade de stack. O principal trade-off é perder SSR nativa do Next.js, mas React Router loaders cobrem maioria dos casos com overhead menor. Supabase e Vercel AI SDK funcionarão sem alterações significativas.

Recomenda-se abordagem incremental: migrar página por página, mantendo aplicação rodando em paralelo se possível (ex: subdomínios ou feature flags).
