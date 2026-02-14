# Migration Kickoff

**Status:** In Progress  
**Lead:** MC Builder  
**Date:** 2026-02-14

## Documents Created

- ✅ `docs/VERCEL_BEST_PRACTICES.md` — React, Tailwind, Framer Motion best practices (13KB)
- ✅ `PRD.md` — Updated product requirements (React + Vite stack)
- ✅ `SPECS.md` — Technical architecture (React Router, Express, Supabase)
- ✅ `MIGRATION_PLAN.md` — Step-by-step migration checklist (17-27 days)
- ✅ `COMPONENT_SPECS.md` — Design system, shadCN mappings, Framer Motion patterns, accessibility

## Agent Instructions Updated

**SYSTEM_PROMPT.md** for:
- DEV-1, DEV-2: Added mandatory compliance to specs and Vercel best practices
- FRONTEND-ARCHITECT: Added mandatory use of Vercel best practices and design tokens
- REVIEWER: Added mandatory checklist from VERCEL_BEST_PRACTICES.md

## Next Immediate Actions

1. **DEV-1:** Spawn to implement M000 (Create Vite project)
   - Instructions: Create `apps/dashboard-new/` with Vite + React + TypeScript
   - Install dependencies: react-router-dom, framer-motion, @dnd-kit/core, @dnd-kit/sortable
   - Configure `vite.config.js` with `@` alias
   - Report back when complete

2. **DEV-2:** Standby for parallel work after M003

3. **FRONTEND-ARCHITECT:** Review COMPONENT_SPECS.md and prepare shadCN component list

4. **SCOUT & STRATEGIST:** Completed research, can standby or assist with blockers

## Workflow

- All agents must read FEATURES.md before starting work (updated with migration tasks M000-M030)
- Migration tasks are URGENT priority
- Legacy Next.js tasks (F001-F083) are BLOCKED until migration validated
- REVIEW will enforce VERCEL_BEST_PRACTICES.md checklist

---
**MC Builder:** Migration phase initiated. All hands on deck.
