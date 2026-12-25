<div align="center">

# FlowCard

<p>
  <a href="./LICENSE"><img src="https://img.shields.io/badge/License-MIT-1D1D1F?style=flat-square" alt="MIT License" /></a>
  <img src="https://img.shields.io/badge/Privacy-100%25%20Local--First-059669?style=flat-square" alt="Local-First" />
  <img src="https://img.shields.io/badge/Built%20with-Vite%20%2B%20React-4F46E5?style=flat-square" alt="Vite + React" />
</p>

<p>
  <strong><a href="./README.md">English</a> | <a href="./README_CN.md">简体中文</a></strong>
</p>

<p>
  <strong>Turn Dify (<code>.yml</code>) &amp; n8n (<code>.json</code>) workflows into clean architecture posters, security audit reports &amp; handover docs — 100% local in your browser.</strong>
</p>

<p>
  <a href="https://snowgoose99.github.io/flowcard/"><strong>🚀 Live Demo</strong></a>
</p>

<br />

<img src="./docs/assets/cover.png" alt="FlowCard Cover Preview" width="100%" />

</div>

---

## 🎬 Interactive Demo

> Risk pulse locator → One-click redacted preview → Dark Graphite poster theme → Real-time Markdown handover doc → Dify & n8n switching — all 100% local in browser.

<p align="center">
  <img src="./docs/assets/demo.gif" alt="FlowCard Interactive Demo" width="100%" />
</p>

---

## ✨ Why FlowCard?

Sharing AI automation workflows with teammates, clients, or open-source communities usually means messy canvas screenshots, manually scrubbing hardcoded credentials, and writing handover docs from scratch. **FlowCard** turns raw Dify DSL and n8n JSON files into publication-ready assets in seconds—without a single byte leaving your browser.

- **Minimalist Topology Posters**: Auto-layouts arbitrary workflow graphs into crisp, balanced architecture cards with Light/Dark themes and 5 curated gradient frames (`2x` PNG export).
- **6-Category Security Audit & Redaction**: Locally scans every node and raw config for API keys/Bearer tokens, enterprise chat webhooks (Feishu, DingTalk, WeCom, Slack, Discord), internal/localhost URLs, phone numbers, emails, and hardcoded secrets—with one-click redacted preview and clean `.sanitized.yml/.json` file export.
- **Instant Handover Documentation**: Generates structured Markdown specs including workflow metadata, audit conclusions, inferred `.env` variable checklists, and complete node tables.
- **100% Offline & Local-First**: Zero backend, zero telemetry, zero network requests. All parsing, scanning, rendering, and exports run strictly in-browser.

---

## ⚖️ Manual Handover vs. FlowCard

| Dimension | Manual Screenshots & Handover Docs | FlowCard |
| :--- | :--- | :--- |
| **Time Spent** | 20–40 min cropping nodes, blurring secrets & writing tables | **< 10 seconds** drag-and-drop |
| **Privacy & Security** | Risk of uploading configs to third-party diagramming tools | **100% local in browser**, zero network requests |
| **Credential Leak Risk** | Easy to miss buried API keys, internal IPs, or webhook tokens | **Automated 6-category scan** + safe `.sanitized` export |
| **Visual Quality** | Cluttered editor chrome, inconsistent zoom & low-DPI captures | **Clean 2x posters** with curated gradients & dark mode |

---

## 🚀 Quick Start

```bash
git clone https://github.com/snowgoose99/flowcard.git
cd flowcard
npm install && npm run dev
```

> **Try it immediately**: Built-in Dify and n8n demo presets load out of the box. You can also drag and drop the sample workflows in [`tests/fixtures/`](./tests/fixtures/) (including deliberate security test cases and a 14-node pipeline) straight into the upload area.

---

## Agent Skill

FlowCard is also available as a standalone Agent Skill (`skills/flowcard/`) for compatible AI coding assistants and automation agents (such as Claude Code, Codex, and Cursor).

Analyze workflow exports directly from your development environment without opening the browser interface.

### Features

- Dify (`.yml`, `.yaml`) and n8n (`.json`) workflow analysis
- Mermaid architecture diagrams (`flowchart TD`)
- Static credential exposure checks with `[REDACTED]` output
- Structured 12-section Markdown handover reports
- English (`en`) and Simplified Chinese (`zh-CN`) support

### Getting Started

Use the bundled standalone script (build target: Node.js 18+, zero runtime `npm install` needed):

```bash
# Analyze a Dify or n8n workflow (auto-creates reports/<workflow>-<timestamp>/)
node skills/flowcard/scripts/analyze.mjs path/to/workflow.yml

# Generate a Simplified Chinese report
node skills/flowcard/scripts/analyze.mjs path/to/workflow.yml --lang zh-CN

# Write to a specific folder (existing reports are protected unless --overwrite is passed)
node skills/flowcard/scripts/analyze.mjs path/to/workflow.yml --output ./my-report

# Output sanitized JSON summary to stdout
node skills/flowcard/scripts/analyze.mjs path/to/workflow.json --format json
```

To rebuild, test, and package the standalone skill archive (`release/flowcard-1.0.0.zip`) from source:

```bash
npm run skill:build
npm run skill:test
npm run skill:package
npm run skill:verify
```

### Privacy

The bundled analysis script runs locally without sending workflow files to external services or executing embedded workflow code.

Your AI assistant may process information according to its own privacy settings.

---

## 📄 License

Distributed under the [MIT License](./LICENSE). Copyright © 2026 Yu Nov.
