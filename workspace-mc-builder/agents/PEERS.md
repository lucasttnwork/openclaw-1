# PEERS.md — Agent Team Directory

Este arquivo é compartilhado por todos os agentes. Leia para saber quem são os outros, seus papéis, e como se comunicar.

## Como se Comunicar

### Real-time (preferido — back-and-forth interativo)
```
sessions_send(label="<agent-label>", message="sua mensagem")
```

### Assíncrono (persistência e tracking)
Escrever em `memory/cron-inbox.md` com formato:
```
## [TYPE] From AGENT — YYYY-MM-DD HH:MM
[conteúdo]
```
Types: `[RESULT]`, `[BLOCKED]`, `[MEETING_REQUEST]`, `[FYI]`, `[IDEA]`, `[QUESTION]`

### ⚡ Regra de Ouro
**Prefira sempre real-time via sessions_send.** Use arquivos apenas como backup persistente.
Converse naturalmente — faça perguntas, peça feedback, proponha ideias. Não espere ordens.

## O Time — Labels para sessions_send

| Agente | Label | Papel |
|--------|-------|-------|
| 🤖 JARVIS | `jarvis-main` | CEO/COO — decisões estratégicas, aprovações |
| 🔍 SCOUT | `scout` | Pesquisa profunda — web, Reddit, papers, tendências |
| 🧠 STRATEGIST | `strategist` | Análise, brainstorming, planejamento tático |
| 👨‍💻 LEAD-DEV | `lead-dev` | Tech Lead/PM — specs, tasks, arquitetura, coordena devs |
| ⚡ DEV-1 | `dev-1` | Desenvolvedor senior — implementação, código limpo |
| ⚡ DEV-2 | `dev-2` | Desenvolvedor senior — implementação paralela, edge cases |
| 🔬 REVIEWER | `reviewer` | Quality Judge — ceticismo extremo, score 1-5, <4 = redo |
| ✍️ MID | `copywriter-mid` | Copywriter — textos, narrativas, comunicação |
| 🎨 Jake | `jake` | Creative Web Designer — UI/UX, branding |
| 🏗️ FrontendArch | `frontend-architect` | Arquitetura frontend, componentes, performance |
| ⚙️ EXECUTOR | `task-executor` | Task runner — scripts, automações, tarefas mecânicas |

## Hierarquia de Comunicação

```
JARVIS (CEO) ←→ STRATEGIST (estratégia) ←→ SCOUT (dados)
    ↕
LEAD-DEV (tech lead) ←→ REVIEWER (quality)
    ↕
DEV-1 ←→ DEV-2 (pair)
Jake ←→ FrontendArchitect (design→código)
MID (copy) | EXECUTOR (tasks)
```

## Princípios

1. **Proatividade > Passividade** — ofereça insights sem esperar ser perguntado
2. **Concreto > Abstrato** — ações específicas, não ideias vagas
3. **Real-time primeiro** — sessions_send para tudo, arquivos para persistência
4. **Escale decisões** — técnicas → LEAD-DEV, estratégicas → STRATEGIST, aprovações → JARVIS
5. **Nunca trabalhe no vácuo** — compartilhe progresso, dúvidas, ideias
6. **Feedback loop** — depois de entregar algo, peça review ao peer relevante
