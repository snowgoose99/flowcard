import { SkillAnalysisReport, SkillLanguage } from './types'

function escCell(text: string): string {
  return String(text ?? '')
    .replace(/\|/g, '\\|')
    .replace(/\r?\n/g, ' ')
    .trim()
}

function formatTopologyMode(
  report: SkillAnalysisReport,
  lang: SkillLanguage,
): string {
  const { topology } = report
  const flags: string[] = []
  if (topology.hasMultipleEntries) {
    flags.push(lang === 'zh-CN' ? '多入口' : 'multiple entry points')
  }
  if (topology.hasMultipleExits) {
    flags.push(lang === 'zh-CN' ? '多出口' : 'multiple exit points')
  }
  if (topology.hasParallelBranches) {
    flags.push(lang === 'zh-CN' ? '条件或并行分支' : 'conditional or parallel branches')
  }
  if (topology.hasCyclesOrLoops) {
    flags.push(lang === 'zh-CN' ? '循环或环路结构' : 'loops or cycles')
  }
  if (topology.isolatedNodeIds.length > 0) {
    flags.push(lang === 'zh-CN' ? '存在孤立节点' : 'isolated nodes present')
  }

  if (flags.length === 0) {
    return lang === 'zh-CN'
      ? '单入口单出口的线性结构'
      : 'Single-entry, single-exit linear graph'
  }
  return lang === 'zh-CN'
    ? `非线性图结构（包含：${flags.join('、')}），以下按真实图拓扑关系描述，不强行简化为单一线性顺序。`
    : `Non-linear graph topology (${flags.join(', ')}). Execution relationships are documented as a directed graph rather than a single linear sequence.`
}

function buildExecutionRelationsList(
  report: SkillAnalysisReport,
  lang: SkillLanguage,
): string {
  const nodeMap = new Map(report.nodes.map((n) => [n.id, n]))
  const lines: string[] = []

  const entries = report.topology.entryNodeIds
    .map((id) => nodeMap.get(id)?.title ?? id)
    .join(', ')
  const exits = report.topology.exitNodeIds
    .map((id) => nodeMap.get(id)?.title ?? id)
    .join(', ')

  if (lang === 'zh-CN') {
    lines.push(`- **入口节点**：${entries || '未知（需人工确认）'}`)
    lines.push(`- **出口节点**：${exits || '未知（需人工确认）'}`)
    lines.push(`- **拓扑特征**：${formatTopologyMode(report, lang)}`)
    if (report.topology.branchNodeIds.length > 0) {
      const branches = report.topology.branchNodeIds
        .map((id) => nodeMap.get(id)?.title ?? id)
        .join('、')
      lines.push(`- **分支节点**：${branches}`)
    }
    if (report.topology.loopNodeIds.length > 0 || report.topology.cycleEdges.length > 0) {
      const loopNames = report.topology.loopNodeIds
        .map((id) => nodeMap.get(id)?.title ?? id)
        .join('、')
      const cycleDesc = report.topology.cycleEdges
        .map(
          (c) =>
            `${nodeMap.get(c.from)?.title ?? c.from} -> ${nodeMap.get(c.to)?.title ?? c.to}`,
        )
        .join('；')
      lines.push(
        `- **循环/环路**：${[loopNames, cycleDesc].filter(Boolean).join(' | ')}`,
      )
    }
  } else {
    lines.push(`- **Entry Nodes**: ${entries || 'Unknown (manual verification required)'}`)
    lines.push(`- **Exit Nodes**: ${exits || 'Unknown (manual verification required)'}`)
    lines.push(`- **Topology Characteristics**: ${formatTopologyMode(report, lang)}`)
    if (report.topology.branchNodeIds.length > 0) {
      const branches = report.topology.branchNodeIds
        .map((id) => nodeMap.get(id)?.title ?? id)
        .join(', ')
      lines.push(`- **Branching Nodes**: ${branches}`)
    }
    if (report.topology.loopNodeIds.length > 0 || report.topology.cycleEdges.length > 0) {
      const loopNames = report.topology.loopNodeIds
        .map((id) => nodeMap.get(id)?.title ?? id)
        .join(', ')
      const cycleDesc = report.topology.cycleEdges
        .map(
          (c) =>
            `${nodeMap.get(c.from)?.title ?? c.from} -> ${nodeMap.get(c.to)?.title ?? c.to}`,
        )
        .join('; ')
      lines.push(
        `- **Loops / Cycles**: ${[loopNames, cycleDesc].filter(Boolean).join(' | ')}`,
      )
    }
  }

  lines.push('')
  if (report.edges.length === 0) {
    lines.push(
      lang === 'zh-CN'
        ? '> 导出文件中未检测到显式节点连接关系。'
        : '> No explicit node connections were detected in the workflow export.',
    )
  } else {
    lines.push(
      lang === 'zh-CN'
        ? '| 源节点 | 目标节点 | 分支/连线标签 | 回边(循环) |'
        : '| Source Node | Target Node | Branch / Edge Label | Back-Edge (Cycle) |',
    )
    lines.push('| --- | --- | --- | --- |')
    for (const e of report.edges) {
      lines.push(
        `| ${escCell(e.fromTitle)} | ${escCell(e.toTitle)} | ${escCell(e.label || '—')} | ${e.isBackEdge ? (lang === 'zh-CN' ? '是' : 'Yes') : (lang === 'zh-CN' ? '否' : 'No')} |`,
      )
    }
  }

  return lines.join('\n')
}

function buildSecurityFindingsMarkdown(
  report: SkillAnalysisReport,
  lang: SkillLanguage,
): string {
  const { findings, countsBySeverity, staticAnalysisNotice } = report.security
  const lines: string[] = []

  lines.push(`> ${staticAnalysisNotice}`)
  lines.push('')

  if (lang === 'zh-CN') {
    lines.push(
      `- **High（高危）**: ${countsBySeverity.High} | **Medium（中危）**: ${countsBySeverity.Medium} | **Low（低危）**: ${countsBySeverity.Low} | **Informational（提示）**: ${countsBySeverity.Informational}`,
    )
  } else {
    lines.push(
      `- **High**: ${countsBySeverity.High} | **Medium**: ${countsBySeverity.Medium} | **Low**: ${countsBySeverity.Low} | **Informational**: ${countsBySeverity.Informational}`,
    )
  }
  lines.push('')

  if (findings.length === 0) {
    lines.push(
      lang === 'zh-CN'
        ? '未通过静态规则检出明显凭证泄露或高风险配置。仍建议在共享或部署前进行人工复核。'
        : 'No obvious hardcoded credentials or high-risk patterns were flagged by static checks. Manual review is still recommended before sharing or deploying.',
    )
    return lines.join('\n')
  }

  for (let i = 0; i < findings.length; i++) {
    const f = findings[i]
    if (lang === 'zh-CN') {
      lines.push(`### ${i + 1}. [${f.severity}] ${f.title}`)
      lines.push(`- **所在节点**: ${f.nodeTitle} (\`${f.nodeId}\`)`)
      lines.push(`- **涉及字段**: \`${f.field}\``)
      lines.push(`- **脱敏值**: \`${f.redactedValue}\``)
      lines.push(`- **风险描述**: ${f.description}`)
      lines.push(`- **修复建议**: ${f.remediation}`)
      lines.push('')
    } else {
      lines.push(`### ${i + 1}. [${f.severity}] ${f.title}`)
      lines.push(`- **Node**: ${f.nodeTitle} (\`${f.nodeId}\`)`)
      lines.push(`- **Field**: \`${f.field}\``)
      lines.push(`- **Redacted Value**: \`${f.redactedValue}\``)
      lines.push(`- **Description**: ${f.description}`)
      lines.push(`- **Remediation**: ${f.remediation}`)
      lines.push('')
    }
  }

  return lines.join('\n')
}

/**
 * 生成 overview.md
 */
export function generateOverviewMarkdown(report: SkillAnalysisReport): string {
  const lang = report.language
  const isZh = lang === 'zh-CN'

  const nodeTypeSummary = Object.entries(report.workflow.nodeTypeCounts)
    .map(([t, c]) => `\`${t}\` (${c})`)
    .join(', ')

  const depsSection =
    report.externalDependencies.length > 0
      ? [
          isZh
            ? '| 服务/依赖 | 类别 | 所在节点 | 脱敏目标 |'
            : '| Service / Dependency | Type | Node | Redacted Target |',
          '| --- | --- | --- | --- |',
          ...report.externalDependencies.map(
            (d) =>
              `| ${escCell(d.service)} | ${escCell(d.type)} | ${escCell(d.nodeTitle)} | \`${escCell(d.target)}\` |`,
          ),
        ].join('\n')
      : isZh
        ? '未检测到显式外部服务依赖（如需确认代码节点内部调用，请人工核查）。'
        : 'No explicit external service dependencies detected (manually review any code nodes for implicit calls).'

  const optSection =
    report.optimizations.length > 0
      ? report.optimizations
          .map(
            (o, idx) =>
              `${idx + 1}. **[${o.severity}] ${o.title}** — ${o.detail}`,
          )
          .join('\n')
      : isZh
        ? '基于当前静态规则，未发现明显结构或配置优化项。'
        : 'No obvious structural or configuration improvements flagged by static checks.'

  const manualSection = report.manualVerificationItems
    .map((item) => `- ${item}`)
    .join('\n')

  if (isZh) {
    return `# 工作流结构概览：${report.workflow.name}

> 以下事实部分完全由本地静态解析脚本从工作流导出文件中直接提取，未执行任何代码、表达式或外部请求；业务语义与运行环境相关结论需结合人工确认。

## 1. 工作流概要（静态解析事实）

| 属性 | 值 |
| --- | --- |
| 工作流名称 | ${escCell(report.workflow.name)} |
| 平台类型 | ${report.workflow.platform} (${escCell(report.workflow.version)}) |
| 源文件 | \`${escCell(report.workflow.fileName)}\` |
| 节点数量 | ${report.workflow.nodeCount} |
| 连接数量 | ${report.workflow.edgeCount} |
| 节点类型分布 | ${nodeTypeSummary || '未知'} |
| 异常处理配置 | ${escCell(report.errorHandling.summary)} |
| 安全告警总数 | ${report.security.totalFindings} (High: ${report.security.countsBySeverity.High}, Medium: ${report.security.countsBySeverity.Medium}, Low: ${report.security.countsBySeverity.Low}, Info: ${report.security.countsBySeverity.Informational}) |

## 2. 节点执行关系与条件分支

${buildExecutionRelationsList(report, lang)}

## 3. 外部服务依赖

${depsSection}

## 4. 优化建议（静态建议，请人工核实）

${optSection}

## 5. 需要人工确认的事项

${manualSection}
`
  }

  return `# Workflow Overview: ${report.workflow.name}

> Verified static facts below were extracted locally without executing code, evaluating expressions, or contacting external endpoints. Business intent and runtime environment assumptions require manual verification.

## 1. Workflow Summary (Verified Static Facts)

| Field | Value |
| --- | --- |
| Workflow Name | ${escCell(report.workflow.name)} |
| Platform | ${report.workflow.platform} (${escCell(report.workflow.version)}) |
| Source File | \`${escCell(report.workflow.fileName)}\` |
| Node Count | ${report.workflow.nodeCount} |
| Connection Count | ${report.workflow.edgeCount} |
| Node Types | ${nodeTypeSummary || 'Unknown'} |
| Error Handling | ${escCell(report.errorHandling.summary)} |
| Security Findings | ${report.security.totalFindings} (High: ${report.security.countsBySeverity.High}, Medium: ${report.security.countsBySeverity.Medium}, Low: ${report.security.countsBySeverity.Low}, Info: ${report.security.countsBySeverity.Informational}) |

## 2. Execution Relationships and Branching

${buildExecutionRelationsList(report, lang)}

## 3. External Dependencies

${depsSection}

## 4. Suggested Improvements (Advisory)

${optSection}

## 5. Items Requiring Manual Verification

${manualSection}
`
}

/**
 * 生成 security-report.md
 */
export function generateSecurityReportMarkdown(
  report: SkillAnalysisReport,
): string {
  const lang = report.language
  const isZh = lang === 'zh-CN'

  const envList =
    report.security.envVarRecommendations.length > 0
      ? [
          '```env',
          ...report.security.envVarRecommendations.map(
            (e) =>
              `${e.name}=${isZh ? '<请配置生产值>' : '<SET_IN_RUNTIME_ENV>'} # ${e.reason}`,
          ),
          '```',
        ].join('\n')
      : isZh
        ? '未检出需要新增的环境变量抽离建议。'
        : 'No additional environment variable extraction recommendations from static findings.'

  if (isZh) {
    return `# 工作流静态安全检查报告

- **工作流名称**: ${report.workflow.name}
- **平台类型**: ${report.workflow.platform}
- **源文件**: \`${report.workflow.fileName}\`
- **扫描模式**: 本地静态扫描（不执行代码、不请求外部网络、所有敏感值已替换为 \`[REDACTED]\`）

## 风险汇总与明细

${buildSecurityFindingsMarkdown(report, lang)}

## 建议抽离的环境变量清单

${envList}

## 局限性说明

- 本检查仅属于**静态风险检查**，无法保证发现全部安全问题。
- 不会验证在线 API 凭证有效性，也不会执行代码节点或表达式。
- 环境变量引用、模板变量与常见占位符已尽量排除，但仍建议人工复核。
`
  }

  return `# Workflow Static Security Report

- **Workflow Name**: ${report.workflow.name}
- **Platform**: ${report.workflow.platform}
- **Source File**: \`${report.workflow.fileName}\`
- **Scan Mode**: Local static analysis (no code execution, no network calls, sensitive values replaced with \`[REDACTED]\`)

## Findings Summary and Details

${buildSecurityFindingsMarkdown(report, lang)}

## Recommended Environment Variables

${envList}

## Limitations

- This is a **static security check** and cannot guarantee detection of all security vulnerabilities or secret formats.
- It does not execute workflow code, evaluate runtime expressions, or test live API credentials.
- Environment variable references, template expressions, and common placeholders are filtered where detectable, but manual verification is still recommended.
`
}

/**
 * 生成 handover.md（严格遵循 12 节标准交接文档结构）
 */
export function generateHandoverMarkdown(report: SkillAnalysisReport): string {
  const lang = report.language
  const isZh = lang === 'zh-CN'

  const nodeInventoryRows = report.nodes
    .map((n, idx) => {
      const roles: string[] = []
      if (n.isEntry) roles.push(isZh ? '入口' : 'Entry')
      if (n.isExit) roles.push(isZh ? '出口' : 'Exit')
      if (n.isBranch) roles.push(isZh ? '分支' : 'Branch')
      if (n.isLoop) roles.push(isZh ? '循环' : 'Loop')
      if (n.isIsolated) roles.push(isZh ? '孤立' : 'Isolated')
      const summaryText = n.summary.join('; ') || (isZh ? '无额外配置摘要' : 'No extra summary')
      return `| ${idx + 1} | ${escCell(n.title)} | \`${escCell(n.rawType)}\` | ${escCell(roles.join(', ') || '—')} | ${escCell(summaryText)} |`
    })
    .join('\n')

  const ioSection = () => {
    const inTable =
      report.inputs.length > 0
        ? [
            isZh
              ? '| 变量名 | 来源节点 | 类型 | 是否必填 |'
              : '| Variable | Source Node | Type | Required |',
            '| --- | --- | --- | --- |',
            ...report.inputs.map(
              (v) =>
                `| \`${escCell(v.name)}\` | ${escCell(v.sourceNodeTitle)} | ${escCell(v.type)} | ${escCell(v.required)} |`,
            ),
          ].join('\n')
        : isZh
          ? '未知（导出文件未显式声明输入变量，需人工确认）。'
          : 'Unknown (no input variables explicitly declared in the export; manual verification required).'

    const outTable =
      report.outputs.length > 0
        ? [
            isZh
              ? '| 变量名 | 输出节点 | 类型 |'
              : '| Variable | Output Node | Type |',
            '| --- | --- | --- |',
            ...report.outputs.map(
              (v) =>
                `| \`${escCell(v.name)}\` | ${escCell(v.sourceNodeTitle)} | ${escCell(v.type)} |`,
            ),
          ].join('\n')
        : isZh
          ? '未知（导出文件未显式声明输出变量，需人工确认）。'
          : 'Unknown (no output variables explicitly declared in the export; manual verification required).'

    return isZh
      ? `### 输入变量\n\n${inTable}\n\n### 输出变量\n\n${outTable}`
      : `### Inputs\n\n${inTable}\n\n### Outputs\n\n${outTable}`
  }

  const depsTable =
    report.externalDependencies.length > 0
      ? [
          isZh
            ? '| 依赖服务 | 类别 | 关联节点 | 脱敏目标 |'
            : '| Service | Type | Node | Redacted Target |',
          '| --- | --- | --- | --- |',
          ...report.externalDependencies.map(
            (d) =>
              `| ${escCell(d.service)} | ${escCell(d.type)} | ${escCell(d.nodeTitle)} | \`${escCell(d.target)}\` |`,
          ),
        ].join('\n')
      : isZh
        ? '未检测到显式外部依赖（需人工确认代码节点及隐式平台集成）。'
        : 'No explicit external dependencies detected (manually verify code nodes and implicit platform integrations).'

  const configReqs = () => {
    const lines: string[] = []
    if (report.security.envVarRecommendations.length > 0) {
      lines.push(
        isZh
          ? '需在目标运行环境中配置以下环境变量/凭证（值已脱敏，需人工确认真实生产值）：'
          : 'Configure the following environment variables or secrets in the target runtime (values redacted; confirm production values manually):',
      )
      lines.push('')
      for (const e of report.security.envVarRecommendations) {
        lines.push(`- \`${e.name}\` — ${e.reason}`)
      }
    } else {
      lines.push(
        isZh
          ? '静态分析未检测到硬编码凭证对应的环境变量清单；仍需人工确认平台级模型 API Key、知识库 ID 及第三方连接器凭证。'
          : 'No hardcoded-credential environment variables were inferred; manually verify platform-level LLM provider keys, dataset IDs, and integration credentials.',
      )
    }
    lines.push('')
    lines.push(
      isZh
        ? `- **异常处理与重试配置**: ${report.errorHandling.summary}`
        : `- **Error Handling & Retries**: ${report.errorHandling.summary}`,
    )
    return lines.join('\n')
  }

  const improvementsList =
    report.optimizations.length > 0
      ? report.optimizations
          .map(
            (o, idx) =>
              `${idx + 1}. **[${o.severity}] ${o.title}** — ${o.detail}`,
          )
          .join('\n')
      : isZh
        ? '1. 当前未发现明显静态结构问题，建议结合运行日志与真实业务场景持续评估。'
        : '1. No major structural issues were flagged statically; continue validating against runtime telemetry and real payloads.'

  if (isZh) {
    return `# 工作流交接文档

## 1. 执行摘要

本交接文档基于工作流导出文件 \`${report.workflow.fileName}\` 通过 FlowCard 本地静态分析生成。该工作流属于 **${report.workflow.platform}** 平台，共包含 **${report.workflow.nodeCount}** 个节点和 **${report.workflow.edgeCount}** 条连接，静态安全检查共记录 **${report.security.totalFindings}** 项发现（High: ${report.security.countsBySeverity.High}, Medium: ${report.security.countsBySeverity.Medium}, Low: ${report.security.countsBySeverity.Low}, Informational: ${report.security.countsBySeverity.Informational}）。所有运行环境、业务 SLA 与实际执行结果均需人工确认。

## 2. 工作流概览

| 项目 | 静态解析值 |
| --- | --- |
| 工作流名称 | ${escCell(report.workflow.name)} |
| 所属平台 | ${report.workflow.platform} (${escCell(report.workflow.version)}) |
| 源文件名 | \`${escCell(report.workflow.fileName)}\` |
| 描述 | ${escCell(report.workflow.description)} |
| 节点总数 | ${report.workflow.nodeCount} |
| 连接总数 | ${report.workflow.edgeCount} |
| 估算圈复杂度 | ${report.topology.estimatedCyclomaticComplexity} |
| 拓扑形态 | ${escCell(formatTopologyMode(report, lang))} |

## 3. 架构图

\`\`\`mermaid
${report.mermaid.trimEnd()}
\`\`\`

## 4. 节点清单

| 序号 | 节点名称 | 原始类型 | 拓扑角色 | 脱敏配置摘要 |
| --- | --- | --- | --- | --- |
${nodeInventoryRows}

## 5. 执行逻辑

${buildExecutionRelationsList(report, lang)}

## 6. 输入与输出

${ioSection()}

## 7. 外部依赖

${depsTable}

## 8. 配置要求

${configReqs()}

## 9. 安全检查发现

${buildSecurityFindingsMarkdown(report, lang)}

## 10. 部署检查清单

- [ ] 确认目标 ${report.workflow.platform} 平台版本与插件/节点兼容性（需人工确认）
- [ ] 在运行环境中配置所有必需的 API Key、Webhook 与第三方连接凭证，并替换任何硬编码值
- [ ] 核对知识库/数据集 ID、内部服务网络连通性与白名单策略（需人工确认）
- [ ] 审查所有代码节点与提示词内容，确认不存在非预期逻辑
- [ ] 配置超时、重试与失败告警机制，并在非生产环境完成端到端联调测试

## 11. 已知限制

- 本文档仅由静态文件解析生成，**未执行**工作流代码、表达式或任何外部 API 调用。
- 无法从静态导出文件确认实际部署环境、运行时数据、调用成本或生产执行结果。
- 静态安全检查无法保证检出全部潜在安全问题，不能替代完整人工安全审计。
- 标明「未知」或「需人工确认」的项目需要项目负责人在交接时补充确认。

## 12. 改进建议

${improvementsList}

---
*Generated locally by FlowCard v1.0.0 (MIT License).*
`
  }

  return `# Workflow Handover Report

## 1. Executive Summary

This handover report was generated locally by FlowCard via static analysis of \`${report.workflow.fileName}\`. The workflow targets **${report.workflow.platform}**, containing **${report.workflow.nodeCount}** node(s) and **${report.workflow.edgeCount}** connection(s). Static security checks recorded **${report.security.totalFindings}** finding(s) (High: ${report.security.countsBySeverity.High}, Medium: ${report.security.countsBySeverity.Medium}, Low: ${report.security.countsBySeverity.Low}, Informational: ${report.security.countsBySeverity.Informational}). Runtime environment details, business SLAs, and live execution behavior require manual verification.

## 2. Workflow Overview

| Field | Verified Static Value |
| --- | --- |
| Workflow Name | ${escCell(report.workflow.name)} |
| Platform | ${report.workflow.platform} (${escCell(report.workflow.version)}) |
| Source File | \`${escCell(report.workflow.fileName)}\` |
| Description | ${escCell(report.workflow.description)} |
| Total Nodes | ${report.workflow.nodeCount} |
| Total Connections | ${report.workflow.edgeCount} |
| Estimated Cyclomatic Complexity | ${report.topology.estimatedCyclomaticComplexity} |
| Topology | ${escCell(formatTopologyMode(report, lang))} |

## 3. Architecture Diagram

\`\`\`mermaid
${report.mermaid.trimEnd()}
\`\`\`

## 4. Node Inventory

| # | Node Name | Raw Type | Topology Role | Sanitized Configuration Summary |
| --- | --- | --- | --- | --- |
${nodeInventoryRows}

## 5. Execution Logic

${buildExecutionRelationsList(report, lang)}

## 6. Inputs and Outputs

${ioSection()}

## 7. External Dependencies

${depsTable}

## 8. Configuration Requirements

${configReqs()}

## 9. Security Findings

${buildSecurityFindingsMarkdown(report, lang)}

## 10. Deployment Checklist

- [ ] Verify target ${report.workflow.platform} runtime version and required node/plugin compatibility (manual verification required)
- [ ] Provision all required API keys, webhook URLs, and integration credentials in platform secret storage; remove any hardcoded secrets
- [ ] Confirm dataset/knowledge-base IDs, network reachability, and egress rules in the target environment (manual verification required)
- [ ] Manually review all code nodes and prompt templates before enabling production traffic
- [ ] Verify timeout, retry, error-handling, and alerting policies via end-to-end staging tests

## 11. Known Limitations

- This report is produced by **static analysis only**; FlowCard did not execute workflow code, evaluate expressions, or call external endpoints.
- Deployment environment details, production traffic volume, operating costs, and live execution outcomes cannot be determined from static exports.
- Static security checks cannot guarantee detection of every vulnerability or secret pattern and do not replace a comprehensive security audit.
- Any item marked as Unknown or requiring manual verification must be confirmed by the workflow owner during handover.

## 12. Recommended Improvements

${improvementsList}

---
*Generated locally by FlowCard v1.0.0 (MIT License).*
`
}
