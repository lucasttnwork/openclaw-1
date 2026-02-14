# BREAKING_CHANGES.md - Guia Rápido de Adaptação

## Mudanças que Quebram (Breaking Changes)

### 1. Environment Variables

| Antes (Next.js) | Depois (Vite) | Ação |
|-----------------|---------------|------|
| `NEXT_PUBLIC_SUPABASE_URL` | `VITE_SUPABASE_URL` | Renomear em `.env`, `.env.example`, código |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | `VITE_SUPABASE_ANON_KEY` | Idem |
| `NEXT_PUBLIC_API_URL` | `VITE_API_URL` | Idem |
| `NEXT_PUBLIC_AI_PROVIDER` | `VITE_AI_PROVIDER` | Idem |

**Código afetado:**
```js
// Before
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;

// After
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
```

---

### 2. Rotas (Page Files)

| Antes (Next.js) | Depois (React Router) | Ação |
|-----------------|----------------------|------|
| `app/page.tsx` (Dashboard) | `src/pages/Dashboard.jsx` | Mover file, adicionar loader |
| `app/layout.tsx` | `src/components/layout/Layout.jsx` | Mover, adaptar props (children → `<Outlet/>`) |
| `app/onboarding/page.tsx` | `src/pages/onboarding/index.jsx` | Renomear structure |
| `app/squad/[id]/page.tsx` | `src/pages/Squad/[id].jsx` | Mudar dyn param syntax |
| `app/not-found.tsx` | `src/pages/NotFound.jsx` | Criar page com rota `*` |
| `app/error.tsx` | `errorElement` no router | Mover para `src/components/common/ErrorPage.jsx` |

**Exemplo de adaptação:**
```tsx
// Before (Next.js layout)
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html>
      <body>
        <Header />
        {children}
        <Footer />
      </body>
    </html>
  );
}

// After (React Router Layout)
import { Outlet } from 'react-router-dom';

export default function Layout() {
  return (
    <>
      <Header />
      <main>
        <Outlet />  {/* Renderiza a página filha */}
      </main>
      <Footer />
    </>
  );
}
```

---

### 3. Data Fetching (Server Components → Loaders)

| Antes (Server Component) | Depois (Loader + Component) | Ação |
|--------------------------|-----------------------------|------|
| `const data = await db.query()` dentro do component | `loader` separado + `useLoaderData()` | Split em 2 funções |

**Antes:**
```tsx
// app/dashboard/page.tsx (Server Component)
export default async function DashboardPage() {
  const { data: tasks } = await supabase.from('tasks').select();
  return <TaskBoard tasks={tasks} />;
}
```

**Depois:**
```jsx
// src/pages/Dashboard.jsx
import { useLoaderData } from 'react-router-dom';

export async function loader({ request }) {
  const { data } = await supabase.from('tasks').select();
  return data;  // serializable only
}

export default function DashboardPage() {
  const tasks = useLoaderData();  // automatically passed
  return <TaskBoard tasks={tasks} />;
}
```

**Limitação:** Loader retorna apenas dados serializáveis (JSON-safe). Não pode retornar objetos complexos (Date, Supabase Response). Necessário transformar:

```js
// Bad: returning SupabaseResponse
return { response: supabaseResponse };  // ❌

// Good: plain data
return { tasks: data, count: data.length };  // ✅
```

---

### 4. API Routes

| Antes (Next.js) | Depois (Express/Vercel Functions) | Ação |
|-----------------|-----------------------------------|------|
| `app/api/tasks/route.ts` | `server/routes/tasks.js` (Express) | Mover para `/server`, reescrever handlers |
| `req.nextUrl` | `req.url` | Adaptar código |
| `NextResponse.json()` | `res.json()` | Mudar API de resposta |
| `NextRequest` | `express.Request` | Mudar tipos |

**Exemplo:**
```ts
// Before - Next.js route handler (app/api/tasks/route.ts)
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const squadId = searchParams.get('squad_id');
  const { data } = await supabase.from('tasks').select().eq('squad_id', squadId);
  return NextResponse.json(data);
}

// After - Express route (server/routes/tasks.js)
router.get('/tasks', async (req, res) => {
  const squadId = req.query.squad_id;
  const { data } = await supabase.from('tasks').select().eq('squad_id', squadId);
  res.json(data);
});
```

**Middleware:** Next.js middleware (`middleware.ts`) → Express middleware (cors, auth, rate-limit)

---

### 5. Middleware

Next.js middleware (`middleware.ts`) é específico. Com React Router, você tem:

**Opção 1: Protected Route Component (Client-side)**
```jsx
// src/components/common/ProtectedRoute.jsx
import { Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

export function ProtectedRoute({ children }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  return children;
}
```

**Opção 2: Loader guard (Server-side)**
```js
export async function loader({ request }) {
  const { session } = await supabase.auth.getSession();
  if (!session) {
    throw new Response('Unauthorized', { status: 401 });
  }
  return { user: session.user };
}
```

**Opção 3: Express middleware (API)**
```js
// server/middleware/auth.js
function authMiddleware(req, res, next) {
  const token = req.headers.authorization?.split(' ')[1];
  // verify JWT...
  next();
}
```

---

### 6. Images

Next.js `<Image>` component é otimizado. Com React puro:

**Before:**
```tsx
import Image from 'next/image';
<Image src="/logo.png" width={200} height={100} alt="Logo" />
```

**After:**
```jsx
<img src="/logo.png" width={200} height={100} alt="Logo" />
// or:
import { Helmet } from 'react-helmet-async';  // para SEO/preload
```

**Se precisa otimização:**
- Usar sharp na API (`/api/image?url=...`) para redimensionar
- Third-party: Cloudinary, Imgix
- Build-time: otimizar images na pasta `public/` (Vite não otimiza)

---

### 7. CSS e Styles

Next.js suporta CSS Modules e CSS-in-JS nativamente. Vite também suporta, mas:

**Se estiver usando Next.js built-in CSS:**
- Mover imports CSS globais para `main.jsx`:
```js
// src/main.jsx
import './styles/index.css';
```

**Tailwind:** Funciona da mesma forma, apenas ajustar `tailwind.config.js` content paths:
```js
content: [
  "./index.html",
  "./src/**/*.{js,ts,jsx,tsx}",
]
```

---

### 8. Link Component

**Before:**
```tsx
import Link from 'next/link';
<Link href="/dashboard" legacyBehavior>  // ou não
```

**After (React Router):**
```jsx
import { Link } from 'react-router-dom';
<Link to="/dashboard">Dashboard</Link>
```

**Diferenças:**
- `href` → `to`
- `legacyBehavior` não existe (React Router sempre renderiza `<a>` ou custom component)
- `prefetch` automático do Next.js não existe (loaders carregam dados, não components)

---

### 9. Scripts no package.json

| Script (Next.js) | Script (Vite) | Ação |
|------------------|---------------|------|
| `next dev` | `vite` | Mudar |
| `next build` | `vite build` | Mudar |
| `next start` | `node dist/server.js` ou `vite preview` | Mudar |
| `next lint` | `eslint .` (mesmo) | Manter |

**Exemplo `package.json` scripts:**
```json
{
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build",
    "preview": "vite preview",
    "start": "node server/index.js",  // se tiver Express
    "lint": "eslint . --ext ts,tsx --report-unused-disable-directives --max-warnings 0",
    "test": "vitest",
    "test:e2e": "playwright test"
  }
}
```

---

### 10. TypeScript Path Aliases

Next.js usa `tsconfig.json` com `baseUrl: "."` e paths como `@/*` configurado automaticamente.

**Vite:** precisa configurar tanto `tsconfig.json` quanto `vite.config.js`:

**tsconfig.json:**
```json
{
  "compilerOptions": {
    "baseUrl": ".",
    "paths": {
      "@/*": ["src/*"]
    }
  }
}
```

**vite.config.js:**
```js
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'path';

export default defineConfig({
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src'),
    },
  },
  // ...
});
```

---

### 11. Build Output e Cache

| Next.js | Vite |
|---------|------|
| `.next/` | `dist/` |
| `.next/cache` | `node_modules/.vite` (ou ` vite-cache` configurável) |
| Incremental build (default) | Dev server HMR (fast) + build fresh (não incremental por padrão) |

**Limpeza:**
```bash
# Next.js
rm -rf .next

# Vite
rm -rf dist node_modules/.vite
```

---

### 12. Hot Module Replacement (HMR)

Next.js: ~500ms refresh (page reload)  
Vite: <100ms (module-level, mantém state)

**Impacto:** Mais rápido desenvolvimento, mas需要注意:
- Efeitos colaterais de modules re-carregados
- Testar HMR com React strict mode (Vite habilita por padrão)

---

### 13. Static Generation (SSG) e Servidor

Next.js: `generateStaticParams` para rotas dinâmicas estáticas  
React Router: não tem SSG built-in

**Alternativas:**
- Pre-render estático via script (prerender pages para build-time)
- Deploy como SPA pura (client-side routing)
- Usar React Router v7 server-side rendering (planejado)

---

## Quick Reference: Antes vs Depois

### Exemplo Completo: Página de Task

**Before (Next.js App Router):**
```tsx
// app/tasks/[id]/page.tsx
import { notFound } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';

export default async function TaskPage({ params }) {
  const supabase = await createClient();
  const { data: task, error } = await supabase
    .from('tasks')
    .select('*')
    .eq('id', params.id)
    .single();

  if (error || !task) notFound();

  return <TaskDetail task={task} />;
}
```

**After (React Router):**
```jsx
// src/pages/Task/[id].jsx
import { useLoaderData, useParams } from 'react-router-dom';
import { supabase } from '../lib/supabase';

export async function loader({ params }) {
  const { data: task, error } = await supabase
    .from('tasks')
    .select('*')
    .eq('id', params.id)
    .single();

  if (error || !task) {
    throw new Response('Not Found', { status: 404 });
  }

  return { task };
}

export default function TaskPage() {
  const { task } = useLoaderData();
  return <TaskDetail task={task} />;
}
```

**Diferenças-chave:**
1. Supabase client importado do `lib/` singleton (não server-side only)
2. Error handling via `throw new Response()` (router catch)
3. `params` vem do loader `context` (não props)
4. Component acessa dados via `useLoaderData()` (não props diretos)

---

## Checklist de Migração por Arquivo

### Para cada `app/*/page.tsx`:
- [ ] Criar equivalente em `src/pages/`
- [ ] Migrar lógica para loader (se async)
- [ ] Ajustar props → `useLoaderData()`
- [ ] Remover Server Component imports (ex: `import db from '@/lib/db'` que só funciona server-side)

### Para cada `app/layout.tsx`:
- [ ] Transformar em `Layout.jsx` (client)
- [ ] Substituir `{children}` por `<Outlet />` (React Router)
- [ ] Remover `<html>`/`<body>` tags (Vite index.html já tem)

### Para cada `app/api/*/route.ts`:
- [ ] Criar `server/routes/*.js`
- [ ] Mudar `NextRequest/NextResponse` → Express `req/res`
- [ ] Ajustar `URL` parsing (NextRequest → native URL)

### Para cada `middleware.ts`:
- [ ] Decidir: client-side (ProtectedRoute) ou server-side (Express middleware)
- [ ] Migrar lógica correspondente

### Global:
- [ ] Buscar/replace `NEXT_PUBLIC_` → `VITE_` em todo código
- [ ] Buscar/replace `next/link` → `react-router-dom`
- [ ] Buscar/replace `next/image` → `<img>` ou remover (se não usado)
- [ ] Buscar/replace `next/navigation` (`useRouter`, `usePathname`) → React Router hooks

---

## Ferramentas de Migração Assistida

### 1. ESLint Plugin para Detectar Next.js APIs

Criar `.eslintrc.js` custom ou usar regras:

```js
rules: {
  'no-restricted-imports': [
    'error',
    {
      paths: [
        { name: 'next', message: 'Use react-router-dom instead' },
        { name: 'next/image', message: 'Use native img or create Image component' },
        { name: 'next/link', message: 'Use react-router-dom Link' },
        { name: 'next/navigation', message: 'Use react-router-dom hooks' },
      ],
    },
  ],
}
```

### 2. Script de Automated Refactor (cautela!)

```bash
# Buscar e substituir patterns (git antes!)
git grep -l "NEXT_PUBLIC_" | xargs sed -i 's/NEXT_PUBLIC_/VITE_/g'
git grep -l "next/link" | xargs sed -i 's/from '"'"'next\/link'"'"'/from '"'"'react-router-dom'"'"'/g'
git grep -l "import Link from 'next/link'" | xargs sed -i 's/Link/Link from react-router-dom/g'  # precisa ajustar manualmente
```

**⚠️** Sempre commit antes de rodar sed, revisar diff.

---

## Troubleshooting Comum

### 1. "Cannot find module '@supabase/supabase-js'"

**Causa:** Pacote não instalado ou import errado.

**Fix:**
```bash
npm install @supabase/supabase-js
```

No código:
```js
import { createClient } from '@supabase/supabase-js';  // correto
```

### 2. "useLoaderData must be used within a router"

**Causa:** Component fora de contexto de rota (não é filho de `<RouterProvider>`).

**Fix:** Verificar se `router.jsx` está sendo utilizado em `main.jsx`:
```js
// src/main.jsx
import { RouterProvider } from 'react-router-dom';
import { router } from './routes/router';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <RouterProvider router={router} />
  </React.StrictMode>
);
```

### 3. "VITE_SUPABASE_URL is undefined"

**Causa:** Variável não definida no `.env` ou Vite não recarregou.

**Fix:**
1. Verificar `.env` tem `VITE_SUPABASE_URL=...`
2. Reiniciar dev server (`Ctrl+C` e `npm run dev`)
3. Nome exato: `VITE_` prefix, não `NEXT_PUBLIC_`

### 4. Loader retorna objeto não-serializável

**Causa:** Retornando `Date`, `SupabaseResponse`, `Blob` no loader.

**Fix:** Serializar para string ou objeto plano:
```js
// Bad:
return { task, created_at: new Date() };

// Good:
return { task, created_at: task.created_at };  // already string from PG
```

---

## Comandos Úteis

```bash
# Development
npm run dev              # Vite dev server (localhost:3000)
npm run dev -- --port 4000  # custom port

# Build
npm run build            # cria dist/
npm run preview          # preview local do build

# API (se separado)
cd server && npm start   # Express em localhost:4000

# Linting
npm run lint -- --fix    # auto-fix

# Testing
npm test                 # unit tests (vitest)
npm run test:e2e         # Playwright

# Bundle analysis (após instalar rollup-plugin-visualizer)
npm run build && npx rollup-plugin-visualizer --outfile bundle.html

# Docker
docker build -t mc-react .
docker run -p 3000:3000 mc-react
```

---

## Rollback Rápido

```bash
# Se produção quebrou, voltar para Next.js:
git checkout main
git pull origin main
# (ou)
git revert <commit_hash_da_migração>
git push origin main
# Fazer rollback no Vercel/ Railway para commit anterior
```

---

*Guia vivo - atualizar durante migração conforme descobrir novos breaking changes*
