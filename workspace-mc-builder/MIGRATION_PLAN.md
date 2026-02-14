# MIGRATION_PLAN.md - Plano Detalhado de Migração

## 1. Resumo Executivo

**Objetivo:** Migrar Mission Control de Next.js 15 (App Router) para React puro + Vite + React Router  
**Duração Estimada:** 15-18 dias úteis (3-4 semanas)  
**Equipe:** 2 desenvolvedores frontend (parallel)  
**Risco:** Médio (features funcionais, mas mudança de paradigma de data fetching)

---

## Fase 0: Preparação (Dia 1)

### Tarefas
1. **Backup e branch**:
   ```bash
   git checkout -b migration/nextjs-to-react
   git push -u origin migration/nextjs-to-react
   ```

2. **Análise de código atual**:
   - Mapear todas as rotas em `app/`
   - Listar Server Components vs Client Components
   - Identificar API Routes em `app/api/`
   - Documentar middleware em `middleware.ts`
   - Listar environment variables (`NEXT_PUBLIC_*`)

3. **Setup novo projeto**:
   ```bash
   npm create vite@latest mission-control-react -- --template react-ts
   cd mission-control-react
   npm install react-router-dom @supabase/supabase-js ai lucide-react
   npm install -D @vitejs/plugin-react
   ```

4. **Configurar Vite** (vite.config.js)
5. **Criar estrutura de pastas** (src/components, src/pages, src/hooks, src/lib)
6. **Configurar TypeScript** (se for usar)

**Entregável:** Projeto Vite rodando em `http://localhost:3000` com "Hello World"

---

## Fase 1: Estrutura Base (Dia 2)

### Tarefas

1. **Configurar Tailwind** (reutilizar config existente)
   - Copiar `tailwind.config.js`
   - Copiar `postcss.config.js`
   - Copiar `src/styles/index.css` (com Tailwind directives)

2. **Criar Supabase client singleton**:
   - `src/lib/supabase.js`
   - Mapear env vars: `NEXT_PUBLIC_SUPABASE_URL` → `VITE_SUPABASE_URL`

3. **Criar hooks básicos**:
   - `src/hooks/useAuth.js` (baseado em `useSupabaseAuth`)
   - `src/hooks/useRealtime.js`
   - `src/hooks/useDebounce.js`

4. **Criar Layout base**:
   - `src/components/layout/Layout.jsx` (Header + Sidebar + Outlet)
   - `src/components/layout/Header.jsx` (logo, user menu, logout)
   - `src/components/layout/Sidebar.jsx` (navigation links based on auth)

5. **Implementar Error Boundary**:
   - `src/components/common/ErrorBoundary.jsx`
   - Usar em `Layout.jsx`

6. **Setup React Router**:
   - `src/routes/router.jsx` com rotas básicas (login, dashboard placeholder)

**Entregável:** Layout navegável com login/logout funcionando (Supabase Auth)

---

## Fase 2: Dashboard (Dias 3-5)

### Tarefas

**Dia 3: Task Board Component**
1. Criar `src/components/dashboard/TaskCard.jsx` (props: task)
2. Criar `src/components/dashboard/TaskBoard.jsx` (colunas: todo, in-progress, done)
3. Implementar drag-and-drop com `dnd-kit`:
   ```bash
   npm install @dnd-kit/core @dnd-kit/sortable @dnd-kit/utilities
   ```
4. Otimistic updates no drag (local state → Supabase update)

**Dia 4: Dashboard Page com Loader**
1. Criar `src/pages/Dashboard.jsx` + `Dashboard.loader.js` (ou loader na mesma file com React Router v6.4)
2. Loader busca tasks via Supabase
3. Integrar TaskBoard com tasks do loader
4. Implementar Filters:
   - `src/components/dashboard/Filters.jsx`
   - search input, status dropdown, assignee filter
   - Juntar params ao loader query

**Dia 5: StatsPanel e Realtime**
1. Criar `src/components/dashboard/StatsPanel.jsx` (cards: total tasks, overdue, velocity)
2. Integrar Realtime subscription em `Dashboard.jsx`:
   - Canal `tasks` com filter por squad_id
   - Atualizar state quando INSERT/UPDATE/DELETE
3. Testar com múltiplos users simultâneos
4. Performance: debounce filters, otimistic updates

**Entregável:** Dashboard funcional com drag-and-drop, filtros, realtime, stats

---

## Fase 3: API Migration (Dias 6-8)

*(Se projeto usa Next.js API Routes)*

### Tarefas

**Dia 6: Express Setup**
1. Criar `server/index.js`:
   ```js
   const express = require('express');
   const cors = require('cors');
   const { router } = require('./routes');
   const app = express();
   app.use(cors({ origin: 'http://localhost:3000' }));
   app.use(express.json());
   app.use('/api', router);
   app.listen(4000);
   ```
2. Mover lógica de `app/api/auth/callback/route.ts` para `server/routes/auth.js`
3. Configurar middleware de JWT verification (opcional se RLS cobre)

**Dia 7: Migrate API Routes**
1. Tasks API (`GET, POST, PATCH, DELETE /api/tasks`)
2. Squads API (`GET /api/squads`, `POST /api/squads`, `POST /api/squads/:id/members`)
3. AI API (`POST /api/ai/suggestions`)
4. Webhooks API (`POST /api/webhooks/slack`)
5. Testar cada endpoint com Postman/curl

**Dia 8: Proxy e CORS**
1. Configurar Vite proxy em `vite.config.js`:
   ```js
   server: {
     proxy: {
       '/api': 'http://localhost:4000'
     }
   }
   ```
2. Testar frontend → API calls
3. CORS: ajustar `Access-Control-Allow-Origin` para produção

**Entregável:** API rodando em `http://localhost:4000` com todas as endpoints funcionando

---

## Fase 4: Squad Management (Dias 9-10)

### Tarefas

**Dia 9: Squad Detail**
1. Criar `src/pages/Squad/[id].jsx` (dynamic route)
2. Loader busca squad + members via `params.id`
3. Criar `src/components/squad/MemberList.jsx` (lista membros com roles)
4. Action para adicionar membro (form email)

**Dia 10: Activity Feed**
1. Criar `src/components/squad/ActivityFeed.jsx`
2. Loader inicial: `SELECT * FROM activities WHERE squad_id = ? ORDER BY created_at DESC LIMIT 50`
3. Realtime subscription em `activities` (INSERT) → prepend no feed
4. Formatador de activity (ex: "João moved task X to Done")
5. Paginação/infinite scroll (opcional)

**Entregável:** Página de squad com membros e feed de atividades em realtime

---

## Fase 5: Onboarding (Dias 11-12)

### Tarefas

**Dia 11: Create Squad Step**
1. `src/pages/onboarding/index.jsx` (rota `/onboarding`)
2. `src/components/onboarding/CreateSquad.jsx` (form name, slug)
3. State global do wizard: `useReducer` com steps: `['create-squad', 'connect-repos', 'integrations']`
4. Supabase insert `squads` no submit

**Dia 12: Connect Repos + Integrations**
1. `src/components/onboarding/ConnectRepos.jsx`:
   - Listar repositórios via GitHub API (Supabase OAuth)
   - Selecionar múltiplos, salvar `squad_repos`
2. `src/components/onboarding/Integrations.jsx`:
   - Conectar Slack/Discord webhooks
   - Configuração de notifications
3. Finalizar wizard → redirect `/dashboard`

**Entregável:** Onboarding completo, novo squad configurado em 3 minutos

---

## Fase 6: AI & Settings (Dias 13-14)

### Tarefas

**Dia 13: AI Suggestions**
1. Criar `src/components/ai/SuggestionPanel.jsx` (sidebar)
2. `src/hooks/useAI.js`:
   - `generateSuggestions({ squadId, tasks })`
   - Streaming de texto (Vercel AI SDK client)
3. API `/api/ai/suggestions` no Express server:
   - Recebe squad context
   - `streamText({ model: openai('gpt-4'), prompt: ... })`
4. Mostrar sugestões em cards com "Apply" button

**Dia 14: Settings Page**
1. `src/pages/Settings.jsx` (rota `/settings`)
2. `src/components/settings/ProfileForm.jsx` (update `profiles`)
3. `src/components/settings/NotificationSettings.jsx` (user_preferences)
4. `src/components/settings/ThemeToggle.jsx` (dark/light mode via Tailwind)
5. Salvar no Supabase com UPSERT

**Entregável:** AI suggestions funcionando, settings completos

---

## Fase 7: Polimento e Testes (Dias 15-17)

### Tarefas

**Dia 15: E2E Tests (Playwright)**
1. Configurar Playwright:
   ```bash
   npm install -D @playwright/test
   npx playwright install
   ```
2. Escrever testes:
   - `login.spec.ts`: login, dashboard load
   - `dashboard.spec.ts`: filter tasks, drag-and-drop
   - `onboarding.spec.ts`: complete wizard
   - `squad.spec.ts`: view squad, add member
3. Rodar em CI (GitHub Actions)

**Dia 16: Performance & Bundle**
1. Bundle analyzer:
   ```bash
   npm run build
   npx rollup-plugin-visualizer --outfile bundle.html
   ```
2. Verificar size (<500KB)
3. Lighthouse audit:
   ```bash
   npm install -g lighthouse
   lighthouse http://localhost:3000 --view
   ```
4. Code splitting: lazy load rotas e componentes pesados
   ```js
   const TaskBoard = lazy(() => import('../components/dashboard/TaskBoard'));
   ```

**Dia 17: Bug Fixes & Final QA**
1. Cross-browser test (Chrome, Firefox, Safari)
2. Mobile responsive
3. Acessibilidade (axe DevTools)
4. Error handling (ErrorBoundary coverage)
5. Teste de carga com 10 usuários simultâneos (simulado)
6. Cleanup: remover console.logs, debuggers

**Entregável:** Testes passando, performance OK, ready for launch

---

## Fase 8: Deploy (Dia 18)

### Tarefas

1. **Produção Build**:
   ```bash
   npm run build   # gera dist/
   ```

2. **Deploy Option A: Vercel** (Serverless API recommended)
   - Push para branch `production`
   - Vercel auto-deploy
   - Configurar Environment Variables no Vercel dashboard (`VITE_*`)
   - API routes: converter Express para Vercel serverless (prefix `api/`)

3. **Deploy Option B: Railway/Docker**
   - Dockerfile provided (multi-stage build)
   - Push para registry
   - Deploy no Railway

4. **Configure Domain & SSL** (if custom domain)

5. **Health Checks**:
   - `/health` endpoint (express) or static file
   - Verify Supabase connection
   - Check realtime connectivity

6. **Monitoramento**:
   - Error reporting: Sentry
   - Analytics: Plausio (privacy-friendly)

7. **Rollout**:
   - Blue-green deployment ou 100% cut
   - A/B testing se necessário (feature flags)

**Entregável:** App em produção (https://mission-control.vercel.app)

---

## Pós-Deploy (Dia 19+)

### Monitoramento Semanal
1. Bundle size (check regression)
2. Error rates (Sentry dashboard)
3. Performance: Core Web Vitals
4. User feedback

### Tarefas Futuras (Backlog)
- Full SSR com React Router v7 server-side (se SEO crítico)
- React Native app (reuse logic com Expo)
- Advanced caching strategy (SWR/React Query)
- Offline mode (PWA)
- Multi-tenant isolation improvements

---

## Gantt Chart Simplificado

```
Dias:   1  2  3  4  5  6  7  8  9 10 11 12 13 14 15 16 17 18
Fase 0: [Preparação]
Fase 1: [Estrutura Base]
Fase 2: [Dashboard      ]
Fase 3: [API Migration        ]
Fase 4: [Squad Management  ]
Fase 5: [Onboarding      ]
Fase 6: [AI & Settings  ]
Fase 7: [Polimento          ]
Fase 8: [Deploy            ]
```

**Total:** 18 dias úteis (3 semanas e 3 dias)

---

## Contingências

### Se atrasar em 3+ dias:
- Priorizar Dashboard e Auth (MVP)
- Adiar Onboarding para Sprint 2
- AI Suggestions para Sprint 3

### Se encontrar blockers de arquitetura:
- Pausar e chamar architect para revisão
- Considerar revert para branch Next.js (rollback plan)

---

## Checklist Final de Deploy

- [ ] Build succeeds locally (`npm run build`)
- [ ] All tests passing (`npm test`)
- [ ] No console errors/warnings in prod mode (`npm run preview`)
- [ ] Env vars configured (`VITE_SUPABASE_URL`, `VITE_AI_API_KEY`)
- [ ] API proxy configured (or serverless functions deployed)
- [ ] SSL certificate valid
- [ ] 404 page handled
- [ ] Error reporting (Sentry) connected
- [ ] Analytics tracking
- [ ] Load balancer/health checks (if needed)
- [ ] Team notified of deployment time
- [ ] Rollback plan documented

---

*Updated: 2025-02-14 (Planning phase)*
