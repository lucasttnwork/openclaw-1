# FEATURES.md - Lista de Features e Implementação

*Atualizado para stack React puro + React Router + Vite*

---

## Features Overview

Cada feature listada com:
- **User Story**
- **Implementação Técnica**
- **Componentes Envolvidos**
- **API Endpoints** (se aplicável)
- **Realtime Events** (se aplicável)
- **Prioridade**

---

## F1: Authentication

### User Story
Como usuário, quero fazer login/logout, para acessar minha squad e dados.

### Implementação

**Frontend:**
- `src/pages/Login.jsx` (client component)
- `src/hooks/useAuth.js` (gerencia sessão)
- `src/components/layout/Header.jsx` (mostra estado auth)

**Técnica:**
- Supabase Auth (`supabase.auth.signInWithPassword`, `signOut`)
- Proteção de rotas via loader: redirecionar se não autenticado

```js
// src/pages/Dashboard.loader.js (separado)
export async function loader({ request }) {
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) {
    throw new Response('Unauthorized', { status: 401 });
  }
  return { session };
}
```

**API:** Nenhuma (Supabase Auth direto)

**Realtime:** Nenhuma

**Prioridade:** P0 (bloqueante)

---

## F2: Dashboard - Task Board

### User Story
Como squad lead, quero visualizar tasks em um quadro kanban, arrastar e soltar, e ver atualizações em tempo real.

### Implementação

**Frontend:**
- `src/pages/Dashboard.jsx` (rota `/`)
- `src/components/dashboard/TaskBoard.jsx` (grid de colunas)
- `src/components/dashboard/TaskCard.jsx` (card individual)
- `src/components/dashboard/Filters.jsx` (filtros por status, assignee)
- `src/components/dashboard/StatsPanel.jsx` (estatísticas)

**Técnica:**
- Data fetching via loader (server-side):
```js
export async function loader({ request }) {
  const url = new URL(request.url);
  const status = url.searchParams.get('status');
  const { data } = await supabase
    .from('tasks')
    .select('*')
    .eq('squad_id', getCurrentSquadId())
    .eq('status', status);
  return data;
}
```

- Realtime subscription:
```js
useEffect(() => {
  const channel = supabase
    .channel('tasks')
    .on('postgres_changes', {
      event: '*',
      schema: 'public',
      table: 'tasks',
      filter: `squad_id=eq.${squadId}`
    }, (payload) => {
      // Atualizar state otimisticamente
    })
    .subscribe();
  return () => supabase.removeChannel(channel);
}, [squadId]);
```

- Drag-and-drop: `dnd-kit` ou `@hello-pangea/dnd`

**API:** Nenhuma (Supabase direto + RLS)

**Realtime Events:**
- `INSERT` task → new card
- `UPDATE` task status → move card
- `DELETE` task → remove card

**Prioridade:** P0

---

## F3: Squad Detail & Member Management

### User Story
Como membro da squad, quero ver detalhes da squad, membros, e convidar novos membros.

### Implementação

**Frontend:**
- `src/pages/Squad/[id].jsx` (dynamic route)
- `src/components/squad/MemberList.jsx`
- `src/components/squad/ActivityFeed.jsx`

**Técnica:**
- Loader para squad + membros:
```js
export async function loader({ params }) {
  const { data: squad } = await supabase
    .from('squads')
    .select('*')
    .eq('id', params.id)
    .single();

  const { data: members } = await supabase
    .from('squad_members')
    .select('user_id, role, profiles(*)')
    .eq('squad_id', params.id);

  return { squad, members };
}
```

- Action para convidar membro (React Router action):
```js
export async function action({ request }) {
  const formData = await request.formData();
  const email = formData.get('email');
  // chamar API de convite
  const response = await fetch('/api/squads/:id/invite', { method: 'POST', body: JSON.stringify({ email }) });
  return redirect(`/squad/${params.id}`);
}
```

**API Endpoints:**
- `GET /api/squads/:id` (opcional se usar loader com Supabase direto)
- `POST /api/squads/:id/invite` (enviar email de convite)

**Realtime Events:**
- `INSERT` em `squad_members` → atualizar member list

**Prioridade:** P0

---

## F4: Onboarding Wizard

### User Story
Como novo usuário, quero configurar minha squad rapidamente, conectar repositórios e integrar com ferramentas.

### Implementação

**Frontend:**
- `src/pages/onboarding/index.jsx` (rota `/onboarding`)
- `src/components/onboarding/CreateSquad.jsx` (Passo 1)
- `src/components/onboarding/ConnectRepos.jsx` (Passo 2)
- `src/components/onboarding/Integrations.jsx` (Passo 3)
- `src/components/onboarding/ProgressBar.jsx`

**Técnica:**
- Estado local com `useReducer` para multi-step
- Dados salvos localmente (localStorage) e sincronizados ao final
- Cada passo validação antes de avançar

```js
const steps = ['create-squad', 'connect-repos', 'integrations'];
const [currentStep, setCurrentStep] = useState(0);
```

- Passo 2: conectar GitHub OAuth (Supabase)
- Passo 3: configurar webhooks (Slack, Discord)

**API:** Supabase OAuth para GitHub, webhook endpoints

**Realtime:** Nenhuma

**Prioridade:** P1

---

## F5: AI Suggestions

### User Story
Como developer, quero sugestões de tasks geradas por IA baseadas no contexto da squad.

### Implementação

**Frontend:**
- `src/components/ai/SuggestionPanel.jsx` (sidebar)
- `src/components/ai/SuggestionCard.jsx`
- `src/hooks/useAI.js`

**Técnica:**
- Client-side hook `useAI`:
```js
export function useAISuggestions({ squadId, context }) {
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(false);

  const generate = async () => {
    setLoading(true);
    const response = await fetch('/api/ai/suggestions', {
      method: 'POST',
      body: JSON.stringify({ squad_id: squadId, context })
    });
    const data = await response.json();
    setSuggestions(data.suggestions);
    setLoading(false);
  };

  return { suggestions, loading, generate };
}
```

- Streaming de resposta:
```js
const { textStream, done } = streamText({ ... });
// Consumir com for await...of textStream
```

**API:**
- `POST /api/ai/suggestions`:
  - Recebe squad_id, recent tasks, squad goals
  - Chama Vercel AI SDK `streamText` com GPT-4
  - Retorna sugestões estruturadas (JSON)

**Realtime:** Nenhuma

**Prioridade:** P2

---

## F6: Settings & Preferences

### User Story
Como usuário, quero configurar meu perfil, notificações e aparência da aplicação.

### Implementação

**Frontend:**
- `src/pages/Settings.jsx`
- `src/components/settings/ProfileForm.jsx`
- `src/components/settings/NotificationSettings.jsx`
- `src/components/settings/ThemeToggle.jsx`

**Técnica:**
- Formulário com React Hook Form + Zod validation
- Salvar preferências no Supabase (tabela `user_settings`) ou localStorage

```js
// Supabase UPSERT:
const { error } = await supabase
  .from('user_settings')
  .upsert({ user_id: userId, theme, notifications });
```

**API:** Direto no Supabase (RLS permite UPDATE only own)

**Realtime:** Nenhuma

**Prioridade:** P2

---

## F7: Activity Feed (Realtime)

### User Story
Como membro da squad, quero ver um feed de atividades recentes (tasks criadas, movidas, comentários).

### Implementação

**Frontend:**
- `src/components/squad/ActivityFeed.jsx`
- Mostrar lista de eventos com timestamp

**Técnica:**
- Loader inicial para buscar últimas 50 atividades
- Realtime subscription em `activities` table:

```js
useEffect(() => {
  const channel = supabase
    .channel('activities')
    .on('postgres_changes', {
      event: 'INSERT',
      schema: 'public',
      table: 'activities',
      filter: `squad_id=eq.${squadId}`
    }, (payload) => {
      setActivities(prev => [payload.new, ...prev].slice(0, 50));
    })
    .subscribe();
  return () => supabase.removeChannel(channel);
}, [squadId]);
```

**API:** Nenhuma (Supabase Realtime)

**Realtime Events:**
- `INSERT` activity → append to feed

**Prioridade:** P1

---

## F8: Error Handling & Loading States

### User Story
Como usuário, quero ver feedback claro quando algo dá errado ou está carregando.

### Implementação

**Frontend:**
- `src/components/common/ErrorBoundary.jsx` (class component)
- `src/components/common/LoadingSpinner.jsx`
- `src/components/common/ErrorPage.jsx`
- Suspense boundaries em rotas com lazy loading

**Técnica:**
- Error boundary top-level em `Layout.jsx`
- Error element por rota no router:
```js
{
  path: 'dashboard',
  element: <Dashboard />,
  errorElement: <DashboardError />,
}
```

- Loader states: `useLoaderData` + `Await` (React Router built-in)
- Optimistic updates: mutações locais antes de confirmar no server

```js
// Optimistic update:
const originalTasks = tasks;
setTasks(tasks.map(t => t.id === taskId ? { ...t, status: 'done' } : t));
try {
  await supabase.from('tasks').update({ status: 'done' }).eq('id', taskId);
} catch (e) {
  setTasks(originalTasks); // rollback
}
```

**Prioridade:** P0 (essencial)

---

## F9: Search & Filtering

### User Story
Como usuário, quero filtrar tasks por status, assignee, e buscar por texto.

### Implementação

**Frontend:**
- `src/components/dashboard/Filters.jsx`
- Debounced input com `useDebounce` hook
- Filtros aplicados no loader (query params)

**Técnica:**
- URL search params:
```js
// loader
const url = new URL(request.url);
const status = url.searchParams.get('status');
const assignee = url.searchParams.get('assignee');
const search = url.searchParams.get('q');

let query = supabase.from('tasks').select();
if (status) query = query.eq('status', status);
if (assignee) query = query.eq('assignee_id', assignee);
if (search) query = query.ilike('title', `%${search}%`);
```

**API:** Nenhuma (Supabase full-text search)

**Prioridade:** P1

---

## F10: Notifications

### User Story
Como usuário, quero receber notificações quando sou mencionado ou minha task é atualizada.

### Implementação

**Frontend:**
- `src/components/common/NotificationBell.jsx`
- `src/components/common/NotificationDropdown.jsx`
- Polling ou WebSocket (Supabase Realtime)

**Técnica:**
- Realtime subscription em `notifications` table filtrada por user_id:
```js
const channel = supabase
  .channel('notifications')
  .on('postgres_changes', {
    event: 'INSERT',
    schema: 'public',
    table: 'notifications',
    filter: `user_id=eq.${userId}`
  }, (payload) => {
    setUnreadCount(prev => prev + 1);
  })
  .subscribe();
```

- Badge count no Header
- Dropdown com listagem de notificações não lidas

**API:** Trigger no banco para criar notifications automaticamente (PostgreSQL function)

**Prioridade:** P2

---

## Features Tracker (Status)

| Feature | Status | Estimativa (dias) | Dependências |
|---------|--------|-------------------|--------------|
| F1 Auth | ✅ Implementado (Supabase) | 1 | - |
| F2 Dashboard | ✅ Em migração | 3 | F1 |
| F3 Squad Detail | 🔄 Planejado | 2 | F1, F2 |
| F4 Onboarding | ⏳ Pendente | 4 | F1, F2, F3 |
| F5 AI Suggestions | ⏳ Pendente | 3 | F2, API AI |
| F6 Settings | ⏳ Pendente | 2 | F1 |
| F7 Activity Feed | 🔄 Em andamento | 2 | F2, F3 |
| F8 Error Handling | 🔄 Em andamento | 1 | - |
| F9 Search/Filter | 🔄 Em andamento | 1 | F2 |
| F10 Notifications | ⏳ Pendente | 2 | F3, Realtime |

---

## Notas de Implementação

### Dynamic Imports

Para reduzir bundle inicial:

```js
// Dashboard com heavy components
const TaskBoard = lazy(() => import('../components/dashboard/TaskBoard'));
const StatsPanel = lazy(() => import('../components/dashboard/StatsPanel'));
```

### Code Splitting Automático

React Router + Vite automaticamente faz code splitting por rota.

### Bundle Size Monitoring

```bash
npm run build
npx rollup-plugin-visualizer --outfile bundle-analysis.html
```

---

## Considerações de Acessibilidade

- ARIA labels em buttons e inputs
- Keyboard navigation (tab order)
- Contrast ratio WCAG AA
- Skip links
- Announce live regions para realtime updates (sr-only)

---

## Performance Targets

| Metric | Target | Instrumentação |
|--------|--------|----------------|
| FCP | < 1.5s | Lighthouse |
| TTI | < 3s | Lighthouse |
| Bundle size (initial) | < 300KB | `webpack-bundle-analyzer` (Rollup) |
| API latency | < 200ms | Supabase dashboard |
| Realtime latency | < 500ms | Client-side timestamp diff |

---

*Rascunho vivo - atualizar conforme avanço da migração*
