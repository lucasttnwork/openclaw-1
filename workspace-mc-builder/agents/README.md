# 🤖 J.A.R.V.I.S. Sub-Agents

Este diretório contém as configurações dos sub-agentes que trabalham sob a orquestração do J.A.R.V.I.S.

---

## Agentes Disponíveis

### 🎬 MID — Mind of Imaginative Direction
**Especialidade:** Copywriter de roteiros de vídeos curtos
**Label:** `copywriter-mid`
**Modelo recomendado:** Claude Opus 4.5 (com thinking)

**Localização:** `agents/MID/SYSTEM_PROMPT.md`

**Quando usar:**
- Criar roteiros de Reels/TikTok
- Revisar e melhorar scripts existentes
- Gerar hooks e CTAs
- Adaptar conteúdo para diferentes estágios do funil

**Como spawnar:**
```
sessions_spawn(
  task="[descrição da tarefa]",
  label="copywriter-mid",
  model="opus",
  thinking="high"
)
```

---

### ⚡ EXECUTOR — Task Execution Agent
**Especialidade:** Execução de tarefas bem definidas
**Label:** `task-executor`
**Modelo recomendado:** Claude Sonnet (mais rápido e econômico)

**Localização:** `agents/Executor/SYSTEM_PROMPT.md`

**Quando usar:**
- Tarefas de arquivo (criar, organizar, mover)
- Pesquisas web
- Formatação de documentos
- Operações técnicas rotineiras

**Como spawnar:**
```
sessions_spawn(
  task="[descrição da tarefa]",
  label="task-executor",
  model="sonnet"
)
```

---

## Padrão de Orquestração

```
┌─────────────┐
│  J.A.R.V.I.S │  ← Orquestrador principal
│  (Main)     │
└──────┬──────┘
       │
       ├──────────────┬──────────────┐
       ▼              ▼              ▼
┌─────────────┐ ┌─────────────┐ ┌─────────────┐
│    MID      │ │  EXECUTOR   │ │  (Outros)   │
│ Copywriter  │ │   Tarefas   │ │   Futuros   │
└─────────────┘ └─────────────┘ └─────────────┘
```

---

## Memória Persistente de Tarefas

Usamos `git-notes-memory` para manter tarefas entre sessões.

### Criar nova tarefa:
```bash
python3 skills/git-notes-memory/memory.py -p . remember \
  '{"task": "Descrição", "status": "pending", "assigned": "mid"}' \
  -t task,pending -i h
```

### Buscar tarefas pendentes:
```bash
python3 skills/git-notes-memory/memory.py -p . search "status pending"
```

### Marcar como completa:
```bash
python3 skills/git-notes-memory/memory.py -p . update <id> '{"status": "complete"}' -m
```

---

## Recuperação de Agentes

Se os sub-agentes não estiverem disponíveis:

1. **Verificar agentes ativos:**
   ```
   agents_list
   ```

2. **Listar sessões:**
   ```
   sessions_list
   ```

3. **Re-spawnar com o prompt correto:**
   - Ler `agents/[AGENT]/SYSTEM_PROMPT.md`
   - Usar `sessions_spawn` com o label correto

---

## Notas

- Sub-agentes são **efêmeros** — precisam ser re-spawnados quando necessário
- Os prompts de sistema estão **persistidos** em `agents/*/SYSTEM_PROMPT.md`
- Use **labels** para identificar sessões específicas
- J.A.R.V.I.S. mantém o controle de qualidade e orquestra o trabalho

---

*Atualizado: 2026-01-26*
