# AGENTS.md — MC Builder

## Equipe Disponível

Todos os sub-agentes rodam com `model="step-flash"` (gratuito).

### Pesquisa & Estratégia
- **SCOUT** (`label="scout"`) — Pesquisa web, bibliotecas, benchmarks
- **STRATEGIST** (`label="strategist"`) — Análise de features, arquitetura, quebra de épicos

### Desenvolvimento
- **DEV-1** (`label="dev-1"`) — Desenvolvedor senior, implementação
- **DEV-2** (`label="dev-2"`) — Desenvolvedor senior, trabalho paralelo
- **FRONTEND-ARCHITECT** (`label="frontend-architect"`) — Design de componentes, UI/UX

### Qualidade
- **REVIEWER** (`label="reviewer"`) — Code review, score 1-5, exige refactor se <4

## Workflow Padrão

```
Feature complexa:
  STRATEGIST (análise) → DEV-1/DEV-2 (impl) → REVIEWER (QA)

Feature de UI:
  FRONTEND-ARCHITECT (design) → DEV-1 (impl) → REVIEWER (QA)

Pesquisa necessária:
  SCOUT (research) → STRATEGIST (análise) → DEV (impl) → REVIEWER (QA)
```

## Comunicação com Sub-agentes

```javascript
sessions_spawn({
  label: "dev-1",
  task: "Implementar feature F###...",
  model: "step-flash",
  runTimeoutSeconds: 600
})

// Depois de coletar resultado:
sessions_spawn({
  label: "reviewer",
  task: "Revisar código em [arquivos]. Score 1-5.",
  model: "step-flash"
})
```

## Regras
1. NUNCA execute código você mesmo
2. SEMPRE use pipeline completo (análise → dev → review)
3. Score <4 = re-spawn dev com feedback do reviewer
4. Max 3 sub-agentes simultâneos
5. Documente tudo em `logs/YYYY-MM-DD.md`
