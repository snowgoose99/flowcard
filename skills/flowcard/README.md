# FlowCard — Dify & n8n Workflow Analyzer (Agent Skill v1.0.0)

Turn complex Dify (`.yml`, `.yaml`) and n8n (`.json`) workflows into clear Mermaid architecture diagrams, static security insights, and structured Markdown handover documentation — 100% locally.

## Features

- **Automatic Format Detection**: Supports Dify YAML/YML and n8n JSON workflow exports.
- **Mermaid Architecture Diagrams**: Generates standard `flowchart TD` diagrams with safe label escaping and secret redaction.
- **Static Security Checks**: Detects common hardcoded API keys, Bearer tokens, passwords, webhook URLs, sensitive URL query parameters, internal IPs, and PII, redacting values as `[REDACTED]`.
- **Handover Documentation**: Generates a 12-section Markdown handover report in English (`en`) or Simplified Chinese (`zh-CN`).
- **Standalone & Zero Runtime Dependencies**: Bundled into a single `scripts/analyze.mjs` script. No `npm install`, no API key, and no external network requests.

## Requirements

- Node.js runtime (build target: Node.js 18+; verified on Node.js v26.15.0 on Windows and Node.js v24.24.0 on Linux).
- Compatible AI agent environment capable of running local scripts (e.g., Claude Code, Codex, Cursor) or direct terminal usage.
- Individual workflow files are limited to 5 MB for static parsing safety.

## Quick Usage

Run the bundled analyzer script directly from the skill directory:

```bash
# Default English report bundle -> reports/<workflow>-<timestamp>/
node scripts/analyze.mjs examples/dify-demo.yml

# Explicit English output to a specific directory (protects existing files by default)
node scripts/analyze.mjs examples/n8n-demo.json --lang en --output ./my-n8n-report

# Overwrite existing report files explicitly when needed
node scripts/analyze.mjs examples/n8n-demo.json --output ./my-n8n-report --overwrite

# Simplified Chinese output -> reports/<workflow>-<timestamp>/
node scripts/analyze.mjs examples/dify-demo.yml --lang zh-CN

# Sanitized JSON summary to stdout
node scripts/analyze.mjs examples/dify-demo.yml --format json

# Show CLI help
node scripts/analyze.mjs --help
```

Each default run creates a unique timestamped folder under `reports/` (printed in the CLI JSON summary as `outputDir`) so consecutive analyses never overwrite or mix reports:

- `overview.md` — Workflow summary, graph topology, dependencies, advisory improvements, and manual verification items
- `architecture.mmd` — Standalone Mermaid `flowchart TD` diagram
- `security-report.md` — Static security check report with `[REDACTED]` values
- `handover.md` — 12-section technical handover document
- `analysis.json` — Sanitized structured analysis data

## 中文简介

FlowCard Agent Skill 支持在本地离线分析 Dify（`.yml` / `.yaml`）和 n8n（`.json`）工作流文件，自动生成 Mermaid 架构图、静态安全检查报告与 12 章节 Markdown 交接文档。内置分析脚本零运行时依赖、不发起网络请求、不执行工作流中的代码或提示词，所有默认输出均经过 `[REDACTED]` 脱敏处理。

## Privacy & Security

- The bundled script processes files strictly on your local machine and makes zero network requests.
- Workflow files are treated as untrusted input: code nodes, expressions, and embedded prompt text are never executed.
- Static security checks cannot guarantee detection of all security risks.
- Your host AI coding assistant may follow its own privacy and data-handling policies.

## Visual Poster Editor

For interactive browser-based visual poster customization and 2x PNG export:
https://snowgoose99.github.io/flowcard/

## License

MIT License. Copyright (c) 2026 Yu Nov. See [LICENSE](./LICENSE) and [THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md).
