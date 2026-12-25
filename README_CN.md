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
  <strong>将 Dify（<code>.yml</code>）与 n8n（<code>.json</code>）工作流一键转化为极简架构海报、安全体检报告与交接说明书 — 100% 浏览器本地离线运行。</strong>
</p>

<p>
  <a href="https://snowgoose99.github.io/flowcard/"><strong>🚀 在线体验（Live Demo）</strong></a>
</p>

<br />

<img src="./docs/assets/cover.png" alt="FlowCard 封面展示图" width="100%" />

</div>

---

## 🎬 交互演示

> 风险节点红光脉冲定位 → 一键脱敏预览 → 切换「深空石墨」深色海报 → 实时生成 Markdown 交接说明书 → Dify / n8n 双生态切换，全程 100% 浏览器离线运行。

<p align="center">
  <img src="./docs/assets/demo.gif" alt="FlowCard 交互演示动图" width="100%" />
</p>

---

## ✨ 核心特性

在团队交接、客户演示或开源分享 AI 工作流时，往往要手动拼截图、肉眼排查密钥、再手写一份交接文档。**FlowCard** 让你把导出的 Dify DSL 或 n8n JSON 直接拖入浏览器，几秒钟内生成可直接外发的脱敏海报与文档，全程不上传任何数据。

- **极简美学拓扑海报导出**：内置动态自动排版引擎，适配任意节点数量（超 12 节点自动折叠防变形），支持浅色/深色双模式与 5 套高质感渐变外壳，一键导出 `2x` 高清 PNG。
- **6 类敏感信息本地扫描与脱敏导出**：精准检出 API Key / Bearer Token、飞书/钉钉/企微/Slack/Discord Webhook、内网与本地地址、手机号/邮箱及硬编码密钥；支持画布节点红光脉冲定位、一键脱敏预览，并导出结构合法的 `.sanitized.yml/.json` 干净文件。
- **实时生成 Markdown 交接说明书**：自动汇总基础信息、安全体检结论、反推需配置的 `.env` 环境变量清单，以及覆盖全部节点的完整清单表格，支持一键复制。
- **100% 浏览器离线运行**：无后端、无埋点、零外部网络请求，敏感配置文件始终留在本地内存中。

---

## ⚖️ 痛点对比

| 对比维度 | 手动拼图 / 手写交接文档 | FlowCard |
| :--- | :--- | :--- |
| **耗时成本** | 20–40 分钟截图拼接、打码、手写节点表 | **10 秒内** 拖拽即得 |
| **隐私安全** | 依赖在线画图或文档工具，存在配置外泄风险 | **100% 浏览器离线**，零网络请求 |
| **密钥漏删风险** | 深层 JSON/YAML 中的 Token、内网 IP 极易遗漏 | **6 类规则自动扫描** + 精准占位符脱敏导出 |
| **视觉观感** | 编辑器杂乱边框、缩放模糊、明暗不统一 | **2x 高清架构海报**，浅/深双色 + 5 套渐变外壳 |

---

## 🚀 快速开始

```bash
git clone https://github.com/snowgoose99/flowcard.git
cd flowcard
npm install && npm run dev
```

> **开箱试玩**：页面已内置 Dify / n8n 演示样例；同时 [`tests/fixtures/`](./tests/fixtures/) 目录内置了带安全测试雷区与多节点排版的真实格式 Dify / n8n 样例文件，可直接拖入左侧上传区体验完整流程。

---

## Agent Skill

FlowCard 同时提供独立的 Agent Skill 版本（位于 [`skills/flowcard/`](./skills/flowcard/)），支持在兼容的 AI 编程助手及智能体环境（如 Claude Code、Codex、Cursor）中直接分析工作流文件。

无需打开网页界面，即可完成工作流结构解析、Mermaid 架构图生成、敏感信息检查及 Markdown 交接文档生成。

### 功能特性

- Dify（`.yml` / `.yaml`）与 n8n（`.json`）工作流分析
- Mermaid 架构图生成（`flowchart TD`）
- 敏感凭证静态检查（默认以 `[REDACTED]` 脱敏）
- 12 章节结构化 Markdown 交接文档
- 简体中文（`zh-CN`）与英文（`en`）支持

### 使用方法

直接运行内置独立分析脚本（构建目标 Node.js 18+，无需执行 `npm install`）：

```bash
# 分析工作流（自动在 reports/<工作流名>-<时间戳>/ 下创建独立目录，避免覆盖旧报告）
node skills/flowcard/scripts/analyze.mjs path/to/workflow.yml

# 生成简体中文报告
node skills/flowcard/scripts/analyze.mjs path/to/workflow.yml --lang zh-CN

# 输出到指定目录（默认保护已有报告，需显式传 --overwrite 才允许覆盖）
node skills/flowcard/scripts/analyze.mjs path/to/workflow.yml --output ./my-report

# 仅输出脱敏后的 JSON 结构化摘要
node skills/flowcard/scripts/analyze.mjs path/to/workflow.json --format json
```

如需从源码重新构建、测试并打包独立发布包（`release/flowcard-1.0.0.zip`）：

```bash
npm run skill:build
npm run skill:test
npm run skill:package
npm run skill:verify
```

### 隐私说明

内置分析脚本在本地运行，不主动向外部服务发送工作流文件，也不会执行工作流中的代码节点或提示词。

所使用的 AI 助手可能根据自身隐私设置处理相关信息。

---

## 📄 开源协议

本项目基于 [MIT License](./LICENSE) 开源。Copyright © 2026 Yu Nov.
