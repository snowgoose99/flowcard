# GitHub Repository Metadata & Versioning Guide

## 1. Dual-Product Versioning Strategy (Single Repository)

FlowCard maintains a single GitHub repository (`snowgoose99/flowcard`) hosting two products that share core parsing and security logic (`src/parsers/`, `src/security/`, `src/types/`):

| Product | Location | Version Source | Current Version | Git Tag Convention |
| --- | --- | --- | --- | --- |
| **Web App (Browser Poster & Editor)** | `src/` | `package.json` (`"version"`) | `0.1.0` | `v0.1.0`, `v0.2.0`, ... |
| **Agent Skill (Standalone CLI & SKILL.md)** | `skill-src/` -> `skills/flowcard/` | `skills/flowcard/SKILL.md` (`metadata.version`) & `scripts/skill/package.mjs` | `1.0.0` | `skill-v1.0.0`, `skill-v1.1.0`, ... |

- Do **not** bump the Web App's `package.json` version to `1.0.0` solely for Skill releases.
- Keep Agensi-specific internal review records, submission checklists, local validation logs, and release ZIPs out of public Git commits (protected via `.gitignore` for `docs/agensi/` and `release/`).

---

## 2. Suggested GitHub Repository Description

> GitHub Description limit: 350 characters. Recommended concise version (166 characters):

```text
Turn Dify (.yml/.yaml) and n8n (.json) workflows into architecture posters, Mermaid diagrams, static security reports, and handover docs — 100% local (Web App + Agent Skill).
```

Alternative shorter version (138 characters):

```text
Local-first Dify & n8n workflow analyzer: browser architecture posters, Mermaid diagrams, credential checks & handover docs (Web + Agent Skill).
```

---

## 3. Suggested GitHub Repository Topics

> GitHub allows up to 20 topics (lowercase letters, numbers, and hyphens only). Recommended 14 topics:

```text
dify
n8n
workflow-automation
agent-skills
ai-agents
mermaid
architecture-diagram
security-audit
static-analysis
handover-documentation
local-first
developer-tools
typescript
open-source
```
