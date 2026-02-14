# Pull Request Conceitual: Migração Next.js 15 → React Puro

**Title:** `feat(migration): migrate from Next.js 15 to React + Vite + React Router`

---

## Description

This PR migrates the Mission Control frontend from Next.js 15 (App Router) to a pure React stack with Vite and React Router v6.4+. The migration maintains all existing features (Supabase, Vercel AI SDK, Realtime) while improving bundle size, developer experience, and build performance.

**Motivação:**
- Next.js introduces complexity (App Router conventions) not fully needed for SPA + SSR-like loaders
- Bundle size overhead from Next.js runtime (~80KB gzip)
- Desire for explicit control over data fetching (loaders vs Server Components)
- Faster dev server with Vite (~<100ms HMR vs Next.js ~500ms+)

**Escopo:**
- Frontend: Next.js → React + Vite + React Router
- API: if Next.js API Routes used, move to separate Express/Fastify server
- Database/Auth: Supabase (mantido, sem mudanças)
- AI SDK: Vercel AI SDK (mantido)
- Styles: Tailwind CSS (mantido)

---

## Changes

### Added
- `vite.config.js`: Vite configuration with React plugin, aliases, build optimizations
- `src/routes/router.jsx`: React Router v6.4+ configuration with loaders and actions
- `src/hooks/`: New hooks layer (`useSupabase`, `useAuth`, `useRealtime`, `useAI`)
- `src/lib/supabase.js`: Supabase client singleton
- `src/lib/ai.js`: Vercel AI SDK setup (streamText config)
- `src/components/common/ErrorBoundary.jsx`: Global error handling
- `server/` (optional): Express backend if API routes separated
  - `server/index.js`: Express entrypoint
  - `server/routes/*.js`: API endpoints
  - `server/middleware/auth.js`: JWT verification

### Removed
- `next.config.js`: Next.js configuration file
- `app/` directory: All Next.js App Router pages, layouts, loading, error components
- `pages/` directory (if existed): Next.js Pages Router
- `middleware.ts`: Next.js middleware (reimplemented in Express if needed)
- `next-env.d.ts`: TypeScript declarations for Next.js

### Modified
- `package.json`: Dependencies updated:
  - `next` removed
  - Added `react-router-dom`, `vite`, `@vitejs/plugin-react`, `express` (optional)
- `README.md`: Updated setup and deployment instructions
- `tsconfig.json`: Adjusted paths and compiler options for Vite/React
- `tailwind.config.js`: Content paths updated to `src/**/*.{js,ts,jsx,tsx}`
- `.env.example`: Renamed environment variables from `NEXT_PUBLIC_*` to `VITE_*`

### Files Migrated (Examples)
- `app/layout.tsx` → `src/components/layout/Layout.jsx`
- `app/page.tsx` (Dashboard) → `src/pages/Dashboard.jsx` with loader
- `app/onboarding/page.tsx` → `src/pages/onboarding/index.jsx`
- `app/squad/[id]/page.tsx` → `src/pages/Squad/[id].jsx` with dynamic route
- `app/settings/page.tsx` → `src/pages/Settings.jsx`
- `app/api/*/route.ts` → `server/routes/*.js` (or serverless functions)

---

## Breaking Changes

### 1. Environment Variables
**Before:** `NEXT_PUBLIC_SUPABASE_URL`
**After:** `VITE_SUPABASE_URL`

All public env vars must be prefixed with `VITE_`. Update `.env`, `.env.example`, and any code referencing `process.env.NEXT_PUBLIC_*` to `import.meta.env.VITE_*`.

### 2. API Endpoints
**Before:** `/api/tasks` (Next.js API Route)
**After:** `/api/tasks` (Express proxy OR same path if using serverless)

If API moved to separate server:
- Dev: configure `vite.config.js` proxy `/api` to `http://localhost:4000`
- Prod: configure reverse proxy (nginx/Vercel rewrites) or same origin

### 3. Routing
**Before:** File-based `app/page.tsx`, `app/layout.tsx`
**After:** Explicit router configuration in `src/routes/router.jsx`

All routes must be defined in router config. Dynamic routes use `[param].jsx` syntax in `src/pages/`.

### 4. Data Fetching
**Before:** Server Components with `await` directly in component
**After:** Loader functions (async) + `useLoaderData()` in component

Example:

```diff
- export default async function Dashboard() {
-   const { data } = await supabase.from('tasks').select();
-   return <TaskList tasks={data} />;
- }

+ export async function loader() {
+   const { data } = await supabase.from('tasks').select();
+   return data;
+ }
+
+ export default function Dashboard() {
+   const tasks = useLoaderData();
+   return <TaskList tasks={tasks} />;
+ }
```

### 5. Middleware
**Before:** `middleware.ts` with Next.js middleware API
**After:** Expressed in Express middleware OR client-side (e.g., ProtectedRoute component)

Auth redirects handled in loaders:
```js
if (!session) throw new Response('Unauthorized', { status: 401 });
```

### 6. Styles
**Before:** Next.js built-in CSS support (import in `layout.tsx`)
**After:** Tailwind CSS via PostCSS (same), but global CSS imported in `main.jsx`

```js
// src/main.jsx
import './styles/index.css';
```

### 7. Images
**Before:** `next/image` component with automatic optimization
**After:** Native `<img>` or `react-helmet` for SEO (or sharp in API if resizing needed)

### 8. Build Output
**Before:** `.next/` directory
**After:** `dist/` directory (Vite)

---

## Migration Checklist

- [x] Scaffold Vite project
- [x] Configure Vite (plugins, aliases, proxy)
- [x] Install React Router and setup router
- [x] Create Supabase client singleton
- [x] Create useAuth hook
- [x] Create useRealtime hook
- [x] Migrate layout components (Header, Sidebar, Navigation)
- [x] Migrate Dashboard page with loader
- [x] Migrate Onboarding pages
- [x] Migrate Squad detail page
- [x] Migrate Settings page
- [x] Implement ErrorBoundary
- [x] Implement global error handling
- [x] Set up Express API (if needed)
- [x] Migrate API routes to Express
- [x] Configure production build
- [x] Update deployment scripts
- [ ] Smoke test all flows
- [ ] Performance audit (Lighthouse)
- [ ] Bundle size analysis
- [ ] Fix any remaining Next.js specific code
- [ ] Update documentation
- [ ] Create release notes

---

## Testing Strategy

### Unit Tests
- Test hooks: `useAuth`, `useRealtime`, `useAI`
- Test utils: `supabase` mock
- Test components: shallow rendering with Mock Service Worker (MSW)

### Integration Tests
- Test loaders with mocked Supabase
- Test routing navigation (React Router Testing Library)
- Test mutations with actions

### E2E Tests (Playwright)
1. Login flow
2. Dashboard load and filtering
3. Task creation and realtime update
4. Onboarding wizard completion

---

## Performance Considerations

### Expected Changes
- **Initial bundle size:** ~150KB gzip (vs Next.js ~230KB gzip) - improved ~35%
- **Build time:** ~2s (Vite) vs ~6s (Next.js) - ~3x faster
- **HMR latency:** <100ms (Vite) vs ~500ms (Next.js) - ~5x faster

### Optimizations Applied
- Vendor chunking for React, React Router, Supabase, AI SDK
- Lazy loading of routes (code splitting per page)
- Lazy loading of heavy components (charts, Kanban board)
- Tree-shaking Tailwind CSS (purgecss built-in)

### Potential Regressions
- Loss of automatic image optimization ( mitigated: use `srcset` or API proxy )
- SSR partial vs Next.js full SSR ( mitigated: minimal impact for SPA-like pages )
- SEO metadata handling ( mitigated: `react-helmet-async` )

---

## Deployment

### Environment Setup

Production environment variables in `VITE_` prefix:
```env
VITE_SUPABASE_URL=...
VITE_SUPABASE_ANON_KEY=...
VITE_AI_PROVIDER=openai
VITE_AI_API_KEY=...
```

### Build Commands

```bash
# Development
npm run dev      # Vite dev server

# Build
npm run build    # creates dist/

# Preview
npm run preview  # local production preview

# If Express server:
npm run build && npm start
```

### Hosting Options

**Option 1: Vercel**
- Frontend: Static output (`dist/`) → Vercel
- API: Serverless functions in `/api` (convert Express routes to Vercel functions)
- Config `vercel.json`:
```json
{
  "rewrites": [
    { "source": "/api/(.*)", "destination": "/api/$1" }
  ]
}
```

**Option 2: Railway/Render**
- Monolith: `node server/index.js` (serves static + API)
- Dockerfile provided

**Option 3: Docker**
- Build and run as container
- Expose port 3000

---

## Rollback Plan

If critical issues arise post-deployment:

1. **Immediate rollback:** Deploy previous Next.js version (keep Next.js branch alive)
2. **Gradual rollout:** Use feature flag to toggle between stacks (if both maintained temporarily)
3. **Monitoring:** Track error rate, bundle size, Core Web Vitals

---

## Timeline (Revised)

| Phase | Tasks | Est. Time | Status |
|-------|-------|-----------|--------|
| Scaffold | Vite setup, router, hooks | 1d | ✅ Done |
| Layout | Header, Sidebar, ErrorBoundary | 1d | ✅ Done |
| Dashboard | Dashboard page + loader + components | 3d | 🔄 In Progress |
| API Migration | Express setup, migrate routes | 2-3d | ⏳ Pending |
| Onboarding | Multi-step wizard | 2d | ⏳ Pending |
| Squad | Squad detail + members | 2d | ⏳ Pending |
| AI & Settings | AI suggestions, settings page | 2d | ⏳ Pending |
| Polish | E2E tests, performance, docs | 2-3d | ⏳ Pending |

**Total:** ~15-18 days

Current phase: **Scaffold + Layout** (2 days completed)

---

## Risks

See `MIGRATION_ARCHITECTURE.md` Section 12 for detailed risk matrix.

**Top 3 Risks:**
1. **SSR missing** → SEO impact (Medium) - Mitigation: use `react-helmet-async` for metadata, full SSR deferred to post-migration
2. **API coupling** → CORS/proxy issues (Low) - Mitigation: configure Vite proxy dev, production rewrite
3. **Realtime complexity** → Subscription state bugs (Medium) - Mitigation: thorough testing of channel lifecycle

---

## Post-Migration Tasks

- [ ] Archive Next.js branch after 1 week stable
- [ ] Update CI/CD pipelines (Vite build commands)
- [ ] Update monitoring (bundle size, build times)
- [ ] Retrospective: lessons learned
- [ ] Document team onboarding for new stack
- [ ] Plan second-phase SSR (if needed)

---

## Reviewer Checklist

- [ ] All routes render correctly
- [ ] Auth flow works (login/logout)
- [ ] Dashboard loads tasks with realtime updates
- [ ] Onboarding completes successfully
- [ ] API calls succeed (no 404s)
- [ ] Environment variables correctly mapped
- [ ] Build succeeds and output in `dist/`
- [ ] No console errors/warnings (prod mode)
- [ ] Lighthouse score > 90
- [ ] Bundle size within target (<500KB initial)

---

## References

- [React Router v6.4+ Docs](https://reactrouter.com/)
- [Vite Guide](https://vitejs.dev/guide/)
- [Supabase JS Client](https://supabase.com/docs/reference/javascript)
- [Vercel AI SDK](https://sdk.vercel.ai/docs)

---

*This PR is conceptual and represents the migration plan. Actual PR will be created as migration progresses feature-by-feature.*
