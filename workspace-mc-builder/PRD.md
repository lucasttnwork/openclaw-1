# PRD - Mission Control (Atualizado para Stack React Puro)

## 1. Visão Geral do Produto

**Mission Control** é uma plataforma de coordinated squad management com dashboard em tempo real, focada em equipes de desenvolvimento e operações. Permite visualizar tarefas, métricas de performance, e comunicação integrada.

### Stack Anterior (Descontinuada)
- Next.js 15 (App Router)
- Supabase (Database + Auth + Realtime)
- Vercel AI SDK
- Tailwind CSS

### Stack Nova (Proposta)
- **React 18+** puro com Vite
- **React Router v6.4+** (roteamento com loaders)
- **Supabase** (database, auth, realtime - inalterado)
- **Vercel AI SDK** (inalterado)
- **Express** ou Fastify (API backend) / Vercel Serverless
- **Tailwind CSS** (continua)

---

## 2. Objetivos do Produto

### 2.1 Goals Principais
- **Coordination**: Centralizar visualização de tasks e squads
- **Real-time Dashboard**: Atualizações instantâneas via Supabase Realtime
- **AI Assistance**: Integração com LLMs para sugestões e automações
- **Onboarding rápido**: Wizard para novos usuários/squads

### 2.2 KPIs de Sucesso
- Time to insight < 2 segundos
- 99% de uptime do dashboard
- Latência de real-time < 500ms
- Adoção por 5 squads em 1 mês

---

## 3. Features (Funcionalidades)

### 3.1 Dashboard
- Visão geral de tasks por status
- Gráficos de velocity e burndown
- Filtros por squad, assignee, tag
- Drag-and drop board (Kanban-style)
- Real-time updates (novas tasks, mudanças de status)

### 3.2 Squad Coordination
- Visualização de componentes da squad
- Atribuição de tasks
- Histórico de atividades
- Notificações de mudanças

### 3.3 Onboarding Wizard
- Passo 1: Criar/join squad
- Passo 2: Conectar repositórios
- Passo 3: Configurar integrações (Slack, GitHub)
- Progresso salvo localmente + server

### 3.4 Settings & Administration
- Gestão de usuários e permissões
- Configuração de webhooks
- Preferências de UI (tema,Layout)
- Logs de auditoria

### 3.5 AI-Powered Features
- Sugestão de tasks (baseado em histórico)
- Auto-attribute por similaridade
- Resumo diário de atividades

---

## 4. User Stories

### Squad Lead
> Como squad lead, quero ver todas as tasks da minha squad em um dashboard, para priorizar trabalho e identificar bloqueios.

### Developer
> Como developer, quero receber notificações quando minha task for atribuída ou comentada, para me manter atualizado.

### Product Manager
> Como PM, quero criar epics e dividir em tasks, e acompanhar progresso geral.

### Admin
> Como admin, quero gerenciar membros e permissões da plataforma.

---

## 5. Requisitos Não-Funcionais

### 5.1 Performance
- First Contentful Paint < 1.5s (onboard)
- Bundle size < 500KB (gzipped)
- Time to interactive < 3s

### 5.2 Disponibilidade
- 99.5% uptime
- Offline mode limitado (cache de dashboard)

### 5.3 Segurança
- Autenticação via Supabase Auth (OAuth + email/password)
- RBAC per squad/project
- HTTPS only
- Rate limiting na API

### 5.4 Escalabilidade
- Suporte a 100 squads simultâneos
- 10k users registrados
- Realtime: até 50k eventos/hora

---

## 6. Arquitetura Técnica (Nova)

```
┌─────────────────┐      ┌──────────────────────────┐
│   Frontend      │      │       API Backend        │
│  (React + Vite) │─────▶│   (Express/Fastify)     │
│                 │      │                          │
│ - React Router  │      │ - Auth middleware        │
│ - Supabase JS   │      │ - CRUD endpoints         │
│ - AI SDK        │      │ - Realtime relay (opt)   │
└─────────────────┘      └─────────────┬────────────┘
                                           │
                                    ┌──────────────┐
                                    │   Supabase   │
                                    │  (DB + Auth) │
                                    └──────────────┘
```

**Decisões:**
- Frontend completamente estático (SPA) com SSR parcial via loaders
- API separada permite escalar independentemente
- Supabase continua como única fonte de verdade

---

## 7. User Flows

### 7.1 Onboarding
1. Usuário acessa `/onboarding`
2. Criar squad ou join existente
3. Conectar GitHub (OAuth)
4. Importar repositórios
5. Finalizar → redireciona para Dashboard

### 7.2 Dashboard
1. Autenticação (Supabase)
2. Carregar tasks do squad atual (loader)
3. Assinar Realtime para mudanças
4. Interações: filtrar, editar, mover (otimistic UI)
5. Logout

---

## 8. Restrições e Premissas

- Equipe de frontend: 2-3 devs
- Time de desenvolvimento: 4-6 semanas (migração)
- Deployment em Vercel ou Railway
- Suporte a Chrome/Firefox/Safari latest 2 versions
- Mobile-first responsive design

---

## 9. Roadmap (Pós-Migração)

| Sprint | Feature | Prioridade |
|--------|---------|------------|
| Sprint 1 | Migração core (Dashboard + Auth) | Alta |
| Sprint 2 | Squad coordination + Realtime | Alta |
| Sprint 3 | Onboarding wizard | Média |
| Sprint 4 | AI suggestions | Baixa |
| Sprint 5 | Mobile app (React Native?) | Futuro |

---

## 10. Métricas de Sucesso (Pós-Launch)

- Active users (DAU/MAU)
- Tasks created/completed per day
- Squad retention (7-day)
- Error rate < 0.1%
- Lighthouse score > 90

---

## Anexos

- [SPECS.md](./SPECS.md) - Arquitetura técnica detalhada
- [FEATURES.md](./FEATURES.md) - Lista detalhada de features
- [MIGRATION_ARCHITECTURE.md](./MIGRATION_ARCHITECTURE.md) - Plano de migração
