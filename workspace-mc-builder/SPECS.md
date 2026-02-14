# SPECS.md - Arquitetura Técnica (Stack React Puro)

## 1. Stack Tecnológico

### Frontend
- **React**: 18.3+ (Hooks, Suspense, Concurrent Features)
- **React Router**: 6.4+ (data loading, mutations)
- **Vite**: 5+ (build tool, dev server)
- **TypeScript**: 5+ (opcional mas recomendado)
- **Tailwind CSS**: 3+ (estilização)
- **Supabase JS Client**: 2+ (database, auth, realtime)
- **Vercel AI SDK**: 3+ (streaming de LLM)
- **Lucide React**: icons

### Backend (se separado)
- **Node.js**: 20+
- **Express** ou **Fastify**: HTTP server
- **Supabase JS Server** (opcional para admin)
- **CORS**: middleware padrão

### Infraestrutura
- **Hosting**: Vercel (Frontend + Serverless Functions) ou Railway (monolith)
- **Database**: Supabase Postgres
- **Realtime**: Supabase Realtime service
- **Cache**: Supabase/Postgres缓存 (não necessário inicial)

---

## 2. Estrutura de Pastas

```
mission-control/
├── src/
│   ├── components/
│   │   ├── common/
│   │   │   ├── Button.jsx
│   │   │   ├── Card.jsx
│   │   │   ├── Input.jsx
│   │   │   ├── Modal.jsx
│   │   │   └── Spinner.jsx
│   │   ├── dashboard/
│   │   │   ├── DashboardLayout.jsx
│   │   │   ├── TaskBoard.jsx
│   │   │   ├── TaskCard.jsx
│   │   │   ├── StatsPanel.jsx
│   │   │   └── Filters.jsx
│   │   ├── layout/
│   │   │   ├── Header.jsx
│   │   │   ├── Sidebar.jsx
│   │   │   ├── Navigation.jsx
│   │   │   └── Layout.jsx (root layout)
│   │   ├── onboarding/
│   │   │   ├── CreateSquad.jsx
│   │   │   ├── ConnectRepos.jsx
│   │   │   ├── Integrations.jsx
│   │   │   └── ProgressBar.jsx
│   │   ├── squad/
│   │   │   ├── SquadDetail.jsx
│   │   │   ├── MemberList.jsx
│   │   │   └── ActivityFeed.jsx
│   │   ├── settings/
│   │   │   ├── Profile.jsx
│   │   │   ├── Permissions.jsx
│   │   │   └── Webhooks.jsx
│   │   └── common/
│   │       ├── ErrorBoundary.jsx
│   │       ├── LoadingSpinner.jsx
│   │       └── ConfirmDialog.jsx
│   ├── features/              # Feature modules (co-located logic)
│   │   ├── tasks/
│   │   │   ├── tasksSlice.js (ou React Query store)
│   │   │   ├── taskAPI.js
│   │   │   └── taskHooks.js
│   │   ├── squads/
│   │   │   └── squadAPI.js
│   │   └── ai/
│   │       └── suggestionsAPI.js
│   ├── hooks/
│   │   ├── useSupabase.js
│   │   ├── useAuth.js
│   │   ├── useRealtime.js
│   │   ├── useAI.js
│   │   └── useDebounce.js
│   ├── lib/
│   │   ├── supabase.js
│   │   ├── ai.js (Vercel AI SDK setup)
│   │   └── utils.js (formatting, validation)
│   ├── pages/
│   │   ├── Dashboard.jsx
│   │   ├── Onboarding/
│   │   │   ├── index.jsx
│   │   │   ├── CreateSquad.jsx
│   │   │   ├── ConnectRepos.jsx
│   │   │   └── Integrations.jsx
│   │   ├── Squad/
│   │   │   └── [id].jsx (dynamic route file)
│   │   ├── Settings.jsx
│   │   ├── Login.jsx
│   │   ├── Signup.jsx
│   │   └── NotFound.jsx
│   ├── routes/
│   │   └── router.jsx (React Router config)
│   ├── styles/
│   │   ├── index.css (Tailwind imports)
│   │   └── components.css
│   ├── types/
│   │   ├── task.ts
│   │   ├── squad.ts
│   │   ├── user.ts
│   │   └── api.ts
│   └── main.jsx (React root entry)
├── server/ (if backend separated)
│   ├── index.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── tasks.js
│   │   ├── squads.js
│   │   └── ai.js
│   ├── middleware/
│   │   ├── cors.js
│   │   ├── auth.js
│   │   └── errorHandler.js
│   └── utils/
│       ├── supabaseAdmin.js
│       └── rateLimit.js
├── public/
│   ├── icons/
│   ├── images/
│   └── favicon.ico
├── .env.example
├── .env
├── index.html
├── vite.config.js
├── tsconfig.json
├── package.json
├── tailwind.config.js
├── postcss.config.js
└── Dockerfile (opcional)

```

---

## 3. Componentes e Padrões

### 3.1 Component Architecture

- **Container Components**: páginas (`Dashboard.jsx`, `Squad/[id].jsx`) gerenciam data fetching via loaders.
- **Presentational Components**: components reutilizáveis (UI pura, props only).
- **Feature Components**: combinam containers + presentational, encapsulam lógica de feature.

### 3.2 Data Fetching Strategy

**Server-side (loaders):** Dados iniciais de páginas SSR-like
- Dashboard: listar tasks com filtros
- Squad/[id]: dados da squad + membros

**Client-side (SWR/React Query ou custom hooks):**
- Mutations (create/update/delete tasks)
- Realtime subscriptions (atualizações de outros usuários)
- AI suggestions polling

### 3.3 State Management

**Local state**: React `useState` / `useReducer`
**Server state**: React Router `loaderData` + `useLoaderData`
**Client cache**: React Query opcional (mas pode ser substituído por loaders + realtime)

### 3.4 Error Handling

- **Global Error Boundary**: em `Layout.jsx` captura erros não tratados
- **Route-specific Error**: `errorElement` no router para erros de loader/action
- **API errors**: catch em loaders e actions, retornar objeto `{ error: true, message }`

---

## 4. API Design (Express Backend)

### 4.1 Endpoints

```
GET    /api/auth/session        # retorna sessão atual
POST   /api/auth/login          # email/password
POST   /api/auth/logout
GET    /api/tasks               # listar (query: squad_id, status)
POST   /api/tasks               # criar
PATCH  /api/tasks/:id           # atualizar
DELETE /api/tasks/:id           # deletar

GET    /api/squads              # listar squads do usuário
GET    /api/squads/:id          # detalhes
POST   /api/squads              # criar squad
POST   /api/squads/:id/members  # adicionar membro

POST   /api/ai/suggestions     # gerar sugestão de task
```

### 4.2 Middlewares

- `cors`: permitir origin do frontend
- `auth`: verificar JWT do Supabase (optional se frontend usa RLS)
- `rateLimit`: limitar requisições bruta
- `errorHandler`: formatar errors JSON

### 4.3 Supabase Integration

- **Row Level Security (RLS)**: usar políticas no banco
- **Service Role Key**: server-side operations only admin
- **Realtime**: frontend usa Supabase JS client diretamente (não passa pelo Express)

---

## 5. Autenticação e Autorização

### 5.1 Flow

1. Usuário faz login no frontend (`supabase.auth.signInWithPassword`)
2. Supabase retorna `session` e `access_token`
3. Frontend armazena token (localStorage/sessionStorage)
4. Para API calls (se proteção server-side), header `Authorization: Bearer <token>`
5. Server verifica token via `jwt.verify` ou Supabase admin SDK

### 5.2 RBAC

- Roles: `admin`, `member`, `viewer`
- Permissões por squad (tabela `squad_members` com role)
- Políticas RLS no Supabase para restringir acesso

---

## 6. Realtime Implementation

### 6.1 Subscriptions Frontend

```js
// Em Dashboard.jsx
useEffect(() => {
  const channel = supabase
    .channel('tasks-changes')
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'tasks', filter: `squad_id=eq.${currentSquad}` },
      (payload) => {
        // Atualizar state local
        setTasks(prev => updateTask(prev, payload));
      }
    )
    .subscribe();

  return () => supabase.removeChannel(channel);
}, [currentSquad]);
```

### 6.2 Realtime Relay (Opcional)

Se precisar que API intermediarie realtime (ex: filtros custom), usar:
- Express com `@supabase/realtime-js` para receber eventos e refazer Broadcast
- Ou manter direto no cliente (simples)

---

## 7. AI SDK Integration

### 7.1 Streaming de Texto

```js
import { streamText } from 'ai';

async function suggestTask({ description }) {
  const { textStream } = await streamText({
    model: openai('gpt-4-turbo'),
    prompt: `Generate a task based on: ${description}`,
  });

  return textStream; // pode ser consumido com React hook
}
```

### 7.2 Componentes UI

```jsx
import { useChat } from 'ai/react';

function AISuggestion() {
  const { messages, input, handleInputChange, handleSubmit } = useChat({
    api: '/api/ai/chat', // endpoint que chama streamText no server
  });

  return (
    <div>
      {messages.map(m => <p key={m.id}>{m.content}</p>)}
      <form onSubmit={handleSubmit}>
        <input value={input} onChange={handleInputChange} />
        <button type="submit">Send</button>
      </form>
    </div>
  );
}
```

---

## 8. Estilização

### 8.1 Tailwind Config

```js
// tailwind.config.js
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#eff6ff',
          100: '#dbeafe',
          500: '#3b82f6',
          600: '#2563eb',
        },
      },
    },
  },
  plugins: [],
}
```

### 8.2 CSS Global

```css
/* src/styles/index.css */
@tailwind base;
@tailwind components;
@tailwind utilities;

@layer utilities {
  .animate-fade-in {
    animation: fadeIn 0.3s ease-in-out;
  }
}
```

---

## 9. Build & Deploy

### 9.1 Vite Build

```bash
npm run build    # gera dist/ com assets otimizados
npm run preview  # preview local
```

### 9.2 Deploy Options

**Option A: Vercel (Serverless API)**
- Frontend: `vite build` → estático
- API: `api/*.js` como serverless functions (usar `vercel dev` ou `now`)
- Config: `vercel.json` para rotas de API

**Option B: Railway (Monolith)**
- Build frontend → `dist/`
- Express serve static files + API routes
- Dockerfile ou deploy direto

**Option C: Docker**
```dockerfile
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:20-alpine
WORKDIR /app
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/server ./server
COPY --from=builder /app/package*.json ./
RUN npm ci --only=production
EXPOSE 3000
CMD ["node", "server/index.js"]
```

---

## 10. Testes

### 10.1 Ferramentas

- **Vitest** (unit/integration)
- **React Testing Library**
- **Playwright** (E2E)

### 10.2 Test Strategy

- Unit: hooks, utility functions
- Integration: components with mock Supabase
- E2E: login → dashboard → create task

---

## 11. TypeScript (se usado)

### 11.1 tsconfig.json

```json
{
  "compilerOptions": {
    "target": "ES2020",
    "useDefineForClassFields": true,
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "react-jsx",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,
    "baseUrl": ".",
    "paths": {
      "@/*": ["src/*"]
    }
  },
  "include": ["src"],
  "references": [{ "path": "./tsconfig.node.json" }]
}
```

### 11.2 Types

```ts
// src/types/task.ts
export interface Task {
  id: string;
  title: string;
  description?: string;
  status: 'todo' | 'in-progress' | 'done';
  assignee_id?: string;
  squad_id: string;
  created_at: string;
  updated_at: string;
}

// src/types/squad.ts
export interface Squad {
  id: string;
  name: string;
  slug: string;
  created_by: string;
  created_at: string;
}

// src/types/user.ts
export interface User {
  id: string;
  email: string;
  user_metadata?: {
    full_name?: string;
    avatar_url?: string;
  };
}
```

---

## 12. Monitoramento e Observabilidade

### 12.1 Frontend Errors

- **Sentry** ou **LogRocket** para capturar erros
- Não mandar PII

### 12.2 Performance

- **Vite + Rollup** bundle analyzer
- Core Web Vitals (Lighthouse)
- Supabase query performance (pg_stat_statements)

### 12.3 Logs

- API: structured logs (pino/winston) → stdout (Docker) ou provider
- Frontend: console.warn apenas em dev, errors reportados

---

## 13. Considerações de Segurança

- **HTTPS everywhere** (SSL/TLS)
- **CORS**: apenas origin do frontend
- **RLS**: políticas no Supabase para proteger dados
- **JWT verification** em API se necessário
- **Rate limiting**: 100 req/min por IP
- **Sanitização**: inputs validados no frontend e backend
- **Dependabot**: atualizar vulnerabilidades

---

## 14. Manutenção

### 14.1 Upgrade Path

- React Router v7 em 2025 (compatível com v6)
- Vite releases: testar em branch `upgrade-vite`
- Supabase client: seguir changelog oficial

### 14.2 Code Quality

- ESLint + Prettier
- Husky + lint-staged
- Conventional Commits
- PR reviews obrigatórios

---

## 15. Glossário

- **Loader**: função que busca dados antes de renderizar rota (React Router)
- **Action**: função que processa mutations (form submits) no React Router
- **RLS**: Row Level Security (Supabase)
- **SSR-like**: Server-Side Rendering parcial via loaders
- **SPA**: Single Page Application

---

*Documento alinhado com PRD.md e MIGRATION_ARCHITECTURE.md*
