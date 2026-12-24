import { SecurityRisk, WorkflowPreset } from '../types/workflow'

function escapeTableCell(text: string): string {
  return text.replace(/\|/g, '\\|').replace(/\r?\n/g, ' ').trim()
}

function inferEnvVarName(risk: SecurityRisk, index: number): string {
  if (risk.envVarName) return risk.envVarName
  const cleaned = risk.sanitizedPlaceholder
    .replace(/^Bearer\s+/i, '')
    .replace(/[{}]/g, '')
    .replace(/^REDACTED_/, '')
    .trim()
  return cleaned || `WORKFLOW_SECRET_${index + 1}`
}

/**
 * 根据当前工作流与脱敏状态，实时生成结构化 Markdown 交接说明书
 */
export function generateWorkflowMarkdown(
  workflow: WorkflowPreset,
  sanitized: boolean,
): string {
  const allNodes = workflow.allNodes ?? workflow.nodes
  const totalNodes = allNodes.length
  const totalEdges = workflow.totalEdgeCount ?? workflow.edges.length
  const riskCount = workflow.risks.length

  const securityConclusion =
    riskCount === 0
      ? '✅ 安全体检通过（未检出硬编码密钥、Webhook、内网地址或隐私联系方式暴露）'
      : sanitized
        ? `✅ 已通过脱敏检查（共检出 ${riskCount} 处敏感信息，均已替换为安全占位符）`
        : `⚠️ 检测到 ${riskCount} 处敏感信息暴露（建议开启「一键脱敏预览」或导出脱敏文件后再对外交付）`

  // 需配置的环境变量清单（去重）
  const envVarMap = new Map<string, string>()
  workflow.risks.forEach((risk, idx) => {
    const varName = inferEnvVarName(risk, idx)
    if (!envVarMap.has(varName)) {
      envVarMap.set(varName, `${risk.nodeLabel} · ${risk.title}`)
    }
  })

  const envSection =
    envVarMap.size > 0
      ? [
          '```env',
          ...Array.from(envVarMap.entries()).map(
            ([name, desc]) => `${name}=<请填入生产值> # ${desc}`,
          ),
          '```',
        ].join('\n')
      : '> 当前工作流未检出需要抽离的明文环境变量。'

  // 安全风险明细
  const riskSection =
    riskCount > 0
      ? workflow.risks
          .map((risk, idx) => {
            const displayVal = sanitized
              ? risk.sanitizedPlaceholder
              : risk.rawPreview
            const severityBadge = risk.severity === 'high' ? '高危' : '中危'
            return [
              `${idx + 1}. **[${severityBadge}] ${risk.nodeLabel} · ${risk.title}**`,
              `   - 当前值：\`${displayVal}\``,
              `   - 风险说明：${risk.detail}`,
              `   - 整改建议：${risk.suggestion}`,
            ].join('\n')
          })
          .join('\n\n')
      : '> 未发现敏感凭证或内网地址暴露，可直接用于团队文档归档。'

  // 完整节点清单 Markdown 表格
  const tableRows = allNodes.map((node, idx) => {
    const configSummary = node.summaryLines
      .map((line) => {
        const val = line.sensitive
          ? sanitized
            ? line.sensitive.sanitizedValue
            : line.sensitive.rawValue
          : line.value
        return `${line.prefix}: \`${val}\``
      })
      .join('；')

    return `| ${idx + 1} | ${escapeTableCell(node.title)} | ${escapeTableCell(node.categoryLabel)} | ${escapeTableCell(configSummary || '—')} |`
  })

  const collapseNote =
    workflow.collapsedNodeCount && workflow.collapsedNodeCount > 0
      ? `\n> 注：可视化海报中已自动折叠 ${workflow.collapsedNodeCount} 个次要节点，下表包含全部 ${totalNodes} 个节点完整清单。\n`
      : ''

  return `# ${workflow.fullTitle}

## 一、工作流基础信息

| 字段 | 内容 |
| --- | --- |
| 所属平台 | ${workflow.platform} (${workflow.version}) |
| 文件名称 | \`${workflow.fileName}\` |
| 节点数量 | ${totalNodes} 个 |
| 连线数量 | ${totalEdges} 条 |
| 业务概述 | ${escapeTableCell(workflow.subtitle)} |

## 二、安全体检结论

${securityConclusion}

${riskSection}

## 三、需配置的环境变量清单

${envSection}

## 四、完整节点清单（共 ${totalNodes} 个）
${collapseNote}
| 序号 | 节点名 | 类型 | 关键配置 |
| --- | --- | --- | --- |
${tableRows.join('\n')}

---
*由 FlowCard · Local First 实时本地生成（所有解析与扫描均在浏览器离线完成，不上传任何配置）*
`
}
