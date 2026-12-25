# FlowCard Agent Skill v1.0.0 (`skill-v1.0.0`)

> **Versioning Note**: FlowCard uses a **single-repository, dual-product** architecture. The browser-based web app remains at `v0.1.0` (unchanged UI, behavior, and GitHub Pages deployment), while the standalone Agent Skill is independently versioned starting at `skill-v1.0.0`.

## Highlights

FlowCard is now available as a standalone, local-first **Agent Skill** for compatible AI coding assistants and agent environments (such as Claude Code, Codex, and Cursor) — sharing the same core Dify/n8n parsers and security scanner as the FlowCard web app.

- **Dify & n8n Auto-Detection**: Parses Dify (`.yml`, `.yaml`) and n8n (`.json`) workflow exports directly from the command line or via AI agents.
- **Mermaid Architecture Diagrams**: Generates standard `flowchart TD` diagrams (`architecture.mmd` and Markdown-embedded) covering all nodes and edges with safe character escaping, directive-injection neutralization, and `[REDACTED]` scrubbing.
- **Static Security Audit**: Detects hardcoded API keys, Bearer tokens, passwords, access tokens, secret keys, sensitive URL query parameters, embedded URL credentials, hardcoded webhooks, internal/localhost URLs, PII, and prompt-injection text signals. All outputs redact sensitive values as `[REDACTED]`.
- **12-Section Handover Reports**: Produces structured technical handover documentation in English (`--lang en`, default) and Simplified Chinese (`--lang zh-CN`).
- **Untrusted Input Safety**: Never executes embedded code nodes, expressions, or prompts; makes zero network requests; enforces file size (5 MB), nesting depth (64), YAML anchor/alias limits, and output path safety.
- **Zero Runtime Dependencies**: Bundled into a single `scripts/analyze.mjs` script (Node.js 18+, no `npm install`, no API key, no telemetry).

## Quick Start

Download and extract `flowcard-1.0.0.zip` (or use `skills/flowcard/` directly from this repository):

```bash
# Default English report bundle -> reports/<workflow>-<timestamp>/
node scripts/analyze.mjs path/to/workflow.yml

# Simplified Chinese handover & security reports
node scripts/analyze.mjs path/to/workflow.yml --lang zh-CN

# Write to a specific directory (protects existing files unless --overwrite is passed)
node scripts/analyze.mjs path/to/workflow.yml --output ./my-report

# Sanitized JSON summary to stdout
node scripts/analyze.mjs path/to/workflow.json --format json
```

## Release Assets

| File | Size | SHA-256 |
| --- | --- | --- |
| `flowcard-1.0.0.zip` | 67.31 KB | `943666308dfb0f322b2a66611deaa7e887f63dd5165f39442428f8bdcdab1ea8` |

- Archive structure: `SKILL.md` is placed directly at the ZIP root.
- License: MIT (`Copyright (c) 2026 Yu Nov`). Bundled third-party dependency: `js-yaml` (MIT, see `THIRD_PARTY_NOTICES.md`).

---

## 中文发布说明

> **版本说明**：FlowCard 采用「单仓库、双产品」架构。网页版保持 `v0.1.0`（界面、交互与 GitHub Pages 部署完全不变），Agent Skill 版采用独立版本管理，首个正式版本为 `skill-v1.0.0`。

### 本次新增

FlowCard 现已提供可独立分发的本地 **Agent Skill** 版本，复用网页版核心 Dify / n8n 解析器与安全扫描逻辑，可在 Claude Code、Codex、Cursor 等 AI 编程助手或本地终端直接使用：

- **自动识别 Dify（`.yml` / `.yaml`）与 n8n（`.json`）工作流**，提取节点拓扑、分支、循环、外部依赖、输入输出与异常处理配置。
- **独立 Mermaid 架构图生成（`flowchart TD`）**，覆盖全量节点与连线，具备特殊字符转义、指令注入防护与敏感字段脱敏。
- **静态安全检查**：覆盖明文 API Key、Bearer Token、密码、Access Token、URL 敏感参数、Webhook、内网地址、隐私信息及提示词注入信号，报告全程以 `[REDACTED]` 脱敏。
- **12 章节双语交接文档**：支持英文（默认）与简体中文（`--lang zh-CN`），自动输出 `overview.md`、`architecture.mmd`、`security-report.md`、`handover.md` 与 `analysis.json`。
- **零运行时依赖与不可信输入隔离**：单文件 `scripts/analyze.mjs`（Node.js 18+），无需 `npm install`、零网络请求、不执行工作流代码与提示词。

### 附件校验

- 发布包：`flowcard-1.0.0.zip`（67.31 KB，`SKILL.md` 直接位于根目录）
- SHA-256：`943666308dfb0f322b2a66611deaa7e887f63dd5165f39442428f8bdcdab1ea8`
- 开源协议：MIT License（完整保留原有开源许可及第三方声明）
