import { JSON_SCHEMA, load as loadYaml } from 'js-yaml'
import { parseDifyWorkflow } from '../src/parsers/difyParser'
import { parseN8nWorkflow } from '../src/parsers/n8nParser'
import { SecurityRisk, WorkflowPreset } from '../src/types/workflow'
import { generateMermaidDiagram } from './mermaid'
import {
  assertFileSizeWithinLimit,
  assertSafeNestingDepth,
  assertSafeYamlStructure,
  hasPromptInjectionSignal,
  REDACTED_TOKEN,
  redactText,
  redactUrl,
} from './safety'
import {
  AnalyzedEdge,
  AnalyzedNode,
  ExternalDependency,
  GraphTopologySummary,
  OptimizationSuggestion,
  SkillAnalysisReport,
  SkillLanguage,
  SkillSecurityFinding,
  SkillSeverity,
  WorkflowIOVariable,
  WorkflowPlatform,
} from './types'

interface RawParsedContext {
  platform: WorkflowPlatform
  rawDoc: Record<string, unknown>
  preset: WorkflowPreset
  rawNodesById: Map<string, Record<string, unknown>>
  rawEdges: Array<{
    id: string
    from: string
    to: string
    label?: string
    isConditional: boolean
  }>
}

const SUPPORTED_EXTENSIONS = /\.(ya?ml|json)$/i

const SAFE_REF_RE =
  /^\s*(?:=?\{\{[\s\S]*\}\}|\$\{[\s\S]*\}|\$(?:env|vars|credentials|secrets|json)\b|process\.env\.|<[^>]+>|\*{3,}|x{3,})/i

const PLACEHOLDER_RE =
  /^(?:your[_-]?.*|replace[_-]?.*|example[_-]?.*|sample[_-]?.*|placeholder|changeme|dummy|test[_-]?key|none|null|undefined|true|false)$/i

function isLikelyDifyObject(doc: unknown): doc is Record<string, unknown> {
  if (!doc || typeof doc !== 'object' || Array.isArray(doc)) return false
  const root = doc as Record<string, unknown>
  const workflow =
    root.workflow && typeof root.workflow === 'object'
      ? (root.workflow as Record<string, unknown>)
      : null
  const graph =
    workflow?.graph && typeof workflow.graph === 'object'
      ? (workflow.graph as Record<string, unknown>)
      : root.graph && typeof root.graph === 'object'
        ? (root.graph as Record<string, unknown>)
        : null
  return Boolean(graph && Array.isArray(graph.nodes) && graph.nodes.length > 0)
}

function isLikelyN8nObject(doc: unknown): doc is Record<string, unknown> {
  if (!doc || typeof doc !== 'object' || Array.isArray(doc)) return false
  const root = doc as Record<string, unknown>
  if (!Array.isArray(root.nodes) || root.nodes.length === 0) return false
  // 校验节点数组至少包含具备 n8n 特征的对象（name 或 type）
  const hasValidN8nNode = root.nodes.some(
    (n) =>
      n &&
      typeof n === 'object' &&
      !Array.isArray(n) &&
      (typeof (n as Record<string, unknown>).type === 'string' ||
        typeof (n as Record<string, unknown>).name === 'string'),
  )
  return hasValidN8nNode
}

/**
 * 自动识别工作流平台与内容结构（不单纯依赖文件扩展名）
 */
function parseAndDetectWorkflow(
  fileName: string,
  rawContent: string,
): RawParsedContext {
  if (!SUPPORTED_EXTENSIONS.test(fileName)) {
    throw new Error(
      `Unsupported file type (${fileName}). Supported formats: Dify (.yml, .yaml) and n8n (.json).`,
    )
  }

  if (!rawContent || !rawContent.trim()) {
    throw new Error(`Input file is empty (${fileName}).`)
  }

  assertFileSizeWithinLimit(Buffer.byteLength(rawContent, 'utf8'))

  const trimmed = rawContent.trim()
  let parsedDoc: unknown = null
  let jsonParseError: string | null = null
  let yamlParseError: string | null = null

  // 优先根据内容首字符尝试 JSON，再回退到安全 YAML
  const looksLikeJson = trimmed.startsWith('{') || trimmed.startsWith('[')
  if (looksLikeJson || /\.json$/i.test(fileName)) {
    try {
      parsedDoc = JSON.parse(rawContent)
    } catch (err) {
      jsonParseError = err instanceof Error ? err.message : 'Invalid JSON syntax'
      // 如果扩展名是 .json 但 JSON 解析失败，直接报错，不误当 YAML 解析
      if (/\.json$/i.test(fileName)) {
        throw new Error(`Invalid JSON syntax: ${jsonParseError}`)
      }
    }
  }

  if (parsedDoc === null) {
    assertSafeYamlStructure(rawContent)
    try {
      parsedDoc = loadYaml(rawContent, { schema: JSON_SCHEMA })
    } catch (err) {
      yamlParseError =
        err instanceof Error ? err.message.split('\n')[0] : 'Invalid YAML syntax'
      throw new Error(`Invalid YAML syntax: ${yamlParseError}`)
    }
  }

  assertSafeNestingDepth(parsedDoc)

  if (!parsedDoc || typeof parsedDoc !== 'object' || Array.isArray(parsedDoc)) {
    throw new Error(
      'Parsed file root is not a valid workflow object. Expected a Dify YAML or n8n JSON workflow export.',
    )
  }

  if (isLikelyDifyObject(parsedDoc)) {
    // 复用现有 Dify 解析器（若输入是 JSON 格式的 Dify，js-yaml 同样支持解析 JSON）
    const preset = parseDifyWorkflow(fileName, rawContent)
    const root = parsedDoc as Record<string, unknown>
    const workflow =
      root.workflow && typeof root.workflow === 'object'
        ? (root.workflow as Record<string, unknown>)
        : {}
    const graph =
      workflow.graph && typeof workflow.graph === 'object'
        ? (workflow.graph as Record<string, unknown>)
        : root.graph && typeof root.graph === 'object'
          ? (root.graph as Record<string, unknown>)
          : root

    const rawNodesById = new Map<string, Record<string, unknown>>()
    const rawNodeList = Array.isArray(graph.nodes) ? graph.nodes : []
    rawNodeList.forEach((n, index) => {
      if (!n || typeof n !== 'object') return
      const rec = n as Record<string, unknown>
      const data =
        rec.data && typeof rec.data === 'object'
          ? (rec.data as Record<string, unknown>)
          : {}
      const t = String(rec.type ?? data.type ?? '').toLowerCase()
      if (t === 'custom-note' || t === 'note') return
      const id = String(rec.id ?? `dify-node-${index + 1}`)
      rawNodesById.set(id, rec)
    })

    const rawEdgeList = Array.isArray(graph.edges) ? graph.edges : []
    const rawEdges = rawEdgeList
      .filter(
        (e): e is Record<string, unknown> =>
          Boolean(e && typeof e === 'object' && (e as Record<string, unknown>).source && (e as Record<string, unknown>).target),
      )
      .map((e, idx) => {
        const handle = String(e.sourceHandle ?? '').toLowerCase()
        let label: string | undefined
        let isConditional = false
        if (handle === 'true') {
          label = 'True'
          isConditional = true
        } else if (handle === 'false') {
          label = 'False'
          isConditional = true
        } else if (handle && handle !== 'source' && !handle.startsWith('handle')) {
          label = handle.slice(0, 24)
          isConditional = true
        }
        return {
          id: String(e.id ?? `dify-edge-${idx + 1}`),
          from: String(e.source),
          to: String(e.target),
          label,
          isConditional,
        }
      })

    return {
      platform: 'Dify',
      rawDoc: parsedDoc,
      preset,
      rawNodesById,
      rawEdges,
    }
  }

  if (isLikelyN8nObject(parsedDoc)) {
    // 若用户以 .yml/.yaml 存了 n8n 结构，转 JSON 字符串供现有 n8nParser 复用
    const n8nJsonText = looksLikeJson ? rawContent : JSON.stringify(parsedDoc)
    const preset = parseN8nWorkflow(fileName, n8nJsonText)
    const root = parsedDoc as Record<string, unknown>
    const rawNodesById = new Map<string, Record<string, unknown>>()
    const nameToId = new Map<string, string>()
    const nameToType = new Map<string, string>()

    const rawNodeList = Array.isArray(root.nodes) ? root.nodes : []
    rawNodeList.forEach((n, index) => {
      if (!n || typeof n !== 'object') return
      const rec = n as Record<string, unknown>
      const t = String(rec.type ?? '').toLowerCase()
      if (t.includes('stickynote')) return
      const id = String(rec.id ?? `n8n-node-${index + 1}`)
      const name = String(rec.name ?? `Node #${index + 1}`).trim()
      rawNodesById.set(id, rec)
      nameToId.set(name, id)
      nameToType.set(name, String(rec.type ?? ''))
    })

    const rawEdges: RawParsedContext['rawEdges'] = []
    const connections =
      root.connections && typeof root.connections === 'object'
        ? (root.connections as Record<string, Record<string, unknown>>)
        : {}

    let edgeIdx = 0
    for (const [sourceName, portMap] of Object.entries(connections)) {
      const fromId = nameToId.get(sourceName)
      if (!fromId || !portMap || typeof portMap !== 'object') continue
      const sourceShortType = (nameToType.get(sourceName) ?? '')
        .split('.')
        .pop()
        ?.toLowerCase() ?? ''

      for (const [portName, branches] of Object.entries(portMap)) {
        if (!Array.isArray(branches)) continue
        branches.forEach((branchTargets, branchIndex) => {
          if (!Array.isArray(branchTargets)) return
          for (const target of branchTargets) {
            if (!target || typeof target !== 'object') continue
            const targetNode = (target as Record<string, unknown>).node
            if (typeof targetNode !== 'string') continue
            const toId = nameToId.get(targetNode)
            if (!toId) continue

            let label: string | undefined
            let isConditional = false
            if (portName === 'main' && branches.length > 1) {
              isConditional = true
              if (sourceShortType === 'if') {
                label = branchIndex === 0 ? 'True' : 'False'
              } else {
                label = `Branch ${branchIndex + 1}`
              }
            } else if (portName !== 'main') {
              label = portName.replace(/^ai_/, 'AI ')
            }

            edgeIdx += 1
            rawEdges.push({
              id: `n8n-edge-${edgeIdx}`,
              from: fromId,
              to: toId,
              label,
              isConditional,
            })
          }
        })
      }
    }

    return {
      platform: 'n8n',
      rawDoc: parsedDoc,
      preset,
      rawNodesById,
      rawEdges,
    }
  }

  throw new Error(
    'Unrecognized workflow structure. Expected a valid Dify workflow (.yml/.yaml with workflow.graph.nodes) or n8n workflow (.json with nodes array).',
  )
}

/**
 * 收集对象中带字段路径的字符串，用于补充安全检测与依赖提取
 */
function collectFieldStrings(
  obj: unknown,
  pathPrefix = '',
  out: Array<{ field: string; value: string }> = [],
  depth = 0,
): Array<{ field: string; value: string }> {
  if (depth > 20 || obj === null || obj === undefined) return out
  if (typeof obj === 'string') {
    if (obj.trim()) out.push({ field: pathPrefix || 'value', value: obj })
    return out
  }
  if (Array.isArray(obj)) {
    obj.forEach((item, idx) =>
      collectFieldStrings(item, `${pathPrefix}[${idx}]`, out, depth + 1),
    )
    return out
  }
  if (typeof obj === 'object') {
    const rec = obj as Record<string, unknown>
    for (const [k, v] of Object.entries(rec)) {
      if (k === 'position' || k === 'positionAbsolute' || k === 'width' || k === 'height') {
        continue
      }
      const nextPath = pathPrefix ? `${pathPrefix}.${k}` : k
      collectFieldStrings(v, nextPath, out, depth + 1)
    }
  }
  return out
}

function isSafeReferenceOrPlaceholder(val: string): boolean {
  const t = val.trim()
  if (!t || t.length < 4) return true
  if (SAFE_REF_RE.test(t)) return true
  if (PLACEHOLDER_RE.test(t)) return true
  if (/\{\{REDACTED_[A-Z0-9_]+\}\}/.test(t)) return true
  if (t === REDACTED_TOKEN) return true
  return false
}

function mapBaseRiskToSkillFinding(
  risk: SecurityRisk,
  nodeTitleMap: Map<string, string>,
  rawNodesById: Map<string, Record<string, unknown>>,
  lang: SkillLanguage,
): SkillSecurityFinding {
  const nodeTitle = nodeTitleMap.get(risk.nodeId) ?? risk.nodeLabel
  // 反查涉及字段
  let matchedField = 'configuration'
  const rawNode = rawNodesById.get(risk.nodeId)
  if (rawNode && risk.rawValue) {
    const fields = collectFieldStrings(rawNode)
    const found = fields.find((f) => f.value.includes(risk.rawValue!))
    if (found) matchedField = found.field
  }

  const severity: SkillSeverity =
    risk.severity === 'high'
      ? 'High'
      : risk.category === 'phone' || risk.category === 'email'
        ? 'Low'
        : 'Medium'

  const category = risk.category ?? 'hardcoded_secret'

  const localized = localizeBaseRisk(category, risk.title, matchedField, risk.envVarName, lang)

  return {
    id: risk.id,
    severity,
    category,
    nodeId: risk.nodeId,
    nodeTitle,
    field: matchedField,
    title: localized.title,
    description: localized.description,
    remediation: localized.remediation,
    redactedValue: REDACTED_TOKEN,
    envVarName: risk.envVarName,
  }
}

function localizeBaseRisk(
  category: string,
  originalTitle: string,
  field: string,
  envVarName: string | undefined,
  lang: SkillLanguage,
): { title: string; description: string; remediation: string } {
  const envHint = envVarName ? `{{${envVarName}}}` : 'an environment variable'
  if (lang === 'zh-CN') {
    switch (category) {
      case 'api_key':
        return {
          title: originalTitle,
          description: `在字段 \`${field}\` 中检测到疑似明文 API 密钥或 Bearer 令牌，原始值已脱敏为 ${REDACTED_TOKEN}。`,
          remediation: `请移除硬编码密钥并改用平台凭证管理或环境变量（如 ${envHint}），同时轮换已暴露凭证。`,
        }
      case 'webhook':
        return {
          title: originalTitle,
          description: `在字段 \`${field}\` 中检测到硬编码 Webhook 地址，可能包含推送凭证。`,
          remediation: `请将 Webhook 地址迁移至环境变量（如 ${envHint}），避免随工作流导出文件外发。`,
        }
      case 'internal_url':
        return {
          title: '内网或本地服务地址',
          description: `在字段 \`${field}\` 中检测到内网 IP 或本地服务地址，分享时可能暴露内部网络拓扑。`,
          remediation: `对外分享或交付前请将内网地址替换为环境变量（如 ${envHint}）或占位符。`,
        }
      case 'phone':
        return {
          title: '明文手机号',
          description: `在字段 \`${field}\` 中检测到疑似个人手机号，存在隐私泄露风险。`,
          remediation: '请移除硬编码手机号，改为运行时动态传入或使用脱敏占位符。',
        }
      case 'email':
        return {
          title: '明文邮箱地址',
          description: `在字段 \`${field}\` 中检测到疑似真实邮箱地址，存在隐私暴露风险。`,
          remediation: '请替换为环境变量或示例域名（如 example.com）。',
        }
      default:
        return {
          title: originalTitle,
          description: `在字段 \`${field}\` 中检测到非环境变量格式的疑似硬编码敏感凭证。`,
          remediation: `请改为通过环境变量（如 ${envHint}）或平台凭证托管注入。`,
        }
    }
  }

  switch (category) {
    case 'api_key':
      return {
        title: originalTitle.includes('Bearer')
          ? 'Hardcoded Bearer Token'
          : originalTitle.includes('GitHub')
            ? 'Hardcoded GitHub Access Token'
            : originalTitle.includes('Google')
              ? 'Hardcoded Google API Key'
              : 'Hardcoded API Key',
        description: `Detected a plaintext API key or bearer token in field \`${field}\`. Value redacted as ${REDACTED_TOKEN}.`,
        remediation: `Move the credential to platform secret storage or an environment variable (e.g., ${envHint}) and rotate the exposed secret.`,
      }
    case 'webhook':
      return {
        title: 'Hardcoded Webhook URL',
        description: `Detected a hardcoded webhook URL in field \`${field}\` that may include an embedded delivery token.`,
        remediation: `Store the webhook URL in an environment variable (e.g., ${envHint}) instead of embedding it in the workflow export.`,
      }
    case 'internal_url':
      return {
        title: 'Internal or Localhost URL',
        description: `Detected an internal IP or localhost endpoint in field \`${field}\`, which may expose internal network topology.`,
        remediation: `Replace internal endpoints with environment variables (e.g., ${envHint}) before sharing externally.`,
      }
    case 'phone':
      return {
        title: 'Plaintext Phone Number',
        description: `Detected a plaintext phone number in field \`${field}\`.`,
        remediation: 'Remove hardcoded personal contact numbers or pass them dynamically at runtime.',
      }
    case 'email':
      return {
        title: 'Plaintext Email Address',
        description: `Detected a potentially real email address in field \`${field}\`.`,
        remediation: 'Replace hardcoded email addresses with environment variables or example.com placeholders before sharing.',
      }
    default:
      return {
        title: 'Hardcoded Secret or Credential',
        description: `Detected a hardcoded secret-like value in sensitive field \`${field}\`.`,
        remediation: `Inject this value via platform credentials or an environment variable (e.g., ${envHint}).`,
      }
  }
}

/**
 * 补充扫描：URL 敏感查询参数、AWS Key / JWT / 通用内嵌凭证、以及提示词注入信号
 */
function runSupplementalSecurityChecks(
  rawNodesById: Map<string, Record<string, unknown>>,
  nodeTitleMap: Map<string, string>,
  existingSecrets: Set<string>,
  lang: SkillLanguage,
): { findings: SkillSecurityFinding[]; promptInjectionSignals: number } {
  const findings: SkillSecurityFinding[] = []
  const dedupe = new Set<string>()
  let promptInjectionSignals = 0

  const urlSensitiveParamRe =
    /https?:\/\/[^\s"'`<>]+\?[^\s"'`<>]*\b(api[_-]?key|apikey|token|access[_-]?token|secret|password|passwd|pwd|key)=([^&#\s"'`<>]+)/gi
  const embeddedCredUrlRe = /https?:\/\/([^/\s:@]+):([^/\s@]+)@[^\s"'`<>]+/gi
  const awsKeyRe = /\bAKIA[0-9A-Z]{16}\b/g
  const jwtRe = /\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\b/g

  for (const [nodeId, rawNode] of rawNodesById.entries()) {
    const nodeTitle = nodeTitleMap.get(nodeId) ?? nodeId
    const fields = collectFieldStrings(rawNode)

    for (const { field, value } of fields) {
      // 1. URL 查询参数含敏感字段
      urlSensitiveParamRe.lastIndex = 0
      let m: RegExpExecArray | null
      while ((m = urlSensitiveParamRe.exec(value)) !== null) {
        const paramName = m[1]
        const paramVal = m[2]
        if (isSafeReferenceOrPlaceholder(paramVal)) continue
        existingSecrets.add(paramVal)
        const key = `${nodeId}:url_param:${field}:${paramName}`
        if (dedupe.has(key)) continue
        dedupe.add(key)
        findings.push({
          id: `risk-extra-${findings.length + 1}-url-param`,
          severity: 'High',
          category: 'url_sensitive_param',
          nodeId,
          nodeTitle,
          field,
          title:
            lang === 'zh-CN'
              ? `URL 包含敏感查询参数 (${paramName})`
              : `URL Contains Sensitive Query Parameter (${paramName})`,
          description:
            lang === 'zh-CN'
              ? `字段 \`${field}\` 中的 URL 查询参数 \`${paramName}\` 疑似包含明文凭证，已脱敏为 ${REDACTED_TOKEN}。`
              : `URL in field \`${field}\` includes a potentially sensitive query parameter \`${paramName}\`. Value redacted as ${REDACTED_TOKEN}.`,
          remediation:
            lang === 'zh-CN'
              ? '避免在 URL 查询参数中传递明文凭证，请改用请求头鉴权并结合环境变量注入。'
              : 'Avoid passing credentials in URL query parameters; move authentication to headers backed by environment variables.',
          redactedValue: REDACTED_TOKEN,
          envVarName: paramName.toUpperCase().replace(/[^A-Z0-9]+/g, '_'),
        })
      }

      // 2. URL 内嵌 user:pass@
      embeddedCredUrlRe.lastIndex = 0
      while ((m = embeddedCredUrlRe.exec(value)) !== null) {
        const pass = m[2]
        if (isSafeReferenceOrPlaceholder(pass)) continue
        existingSecrets.add(pass)
        existingSecrets.add(`${m[1]}:${m[2]}`)
        const key = `${nodeId}:embedded_url:${field}`
        if (dedupe.has(key)) continue
        dedupe.add(key)
        findings.push({
          id: `risk-extra-${findings.length + 1}-embedded-cred`,
          severity: 'High',
          category: 'hardcoded_secret',
          nodeId,
          nodeTitle,
          field,
          title:
            lang === 'zh-CN'
              ? 'URL 内嵌身份凭证'
              : 'Embedded Credentials in URL',
          description:
            lang === 'zh-CN'
              ? `字段 \`${field}\` 中的 URL 包含明文用户名与密码，已脱敏为 ${REDACTED_TOKEN}。`
              : `URL in field \`${field}\` contains embedded basic authentication credentials. Redacted as ${REDACTED_TOKEN}.`,
          remediation:
            lang === 'zh-CN'
              ? '请移除 URL 中内嵌的账号密码，改用平台凭证管理或环境变量。'
              : 'Remove credentials from the URL and configure authentication via platform credentials or environment variables.',
          redactedValue: REDACTED_TOKEN,
          envVarName: 'SERVICE_AUTH_CREDENTIALS',
        })
      }

      // 3. AWS Access Key ID
      awsKeyRe.lastIndex = 0
      while ((m = awsKeyRe.exec(value)) !== null) {
        const raw = m[0]
        if (existingSecrets.has(raw) || isSafeReferenceOrPlaceholder(raw)) continue
        existingSecrets.add(raw)
        findings.push({
          id: `risk-extra-${findings.length + 1}-aws`,
          severity: 'High',
          category: 'access_token',
          nodeId,
          nodeTitle,
          field,
          title:
            lang === 'zh-CN'
              ? '明文 AWS Access Key ID'
              : 'Hardcoded AWS Access Key ID',
          description:
            lang === 'zh-CN'
              ? `字段 \`${field}\` 检测到疑似明文 AWS Access Key ID，已脱敏为 ${REDACTED_TOKEN}。`
              : `Detected a plaintext AWS Access Key ID in field \`${field}\`. Redacted as ${REDACTED_TOKEN}.`,
          remediation:
            lang === 'zh-CN'
              ? '请迁移至 IAM 角色或环境变量（AWS_ACCESS_KEY_ID）并轮换密钥。'
              : 'Migrate to IAM roles or environment variables (AWS_ACCESS_KEY_ID) and rotate the key.',
          redactedValue: REDACTED_TOKEN,
          envVarName: 'AWS_ACCESS_KEY_ID',
        })
      }

      // 4. 明文 JWT Token
      jwtRe.lastIndex = 0
      while ((m = jwtRe.exec(value)) !== null) {
        const raw = m[0]
        if (existingSecrets.has(raw) || isSafeReferenceOrPlaceholder(raw)) continue
        existingSecrets.add(raw)
        findings.push({
          id: `risk-extra-${findings.length + 1}-jwt`,
          severity: 'High',
          category: 'access_token',
          nodeId,
          nodeTitle,
          field,
          title:
            lang === 'zh-CN' ? '明文 JWT 令牌' : 'Hardcoded JWT Token',
          description:
            lang === 'zh-CN'
              ? `字段 \`${field}\` 检测到疑似明文 JWT 令牌，已脱敏为 ${REDACTED_TOKEN}。`
              : `Detected a hardcoded JWT token in field \`${field}\`. Redacted as ${REDACTED_TOKEN}.`,
          remediation:
            lang === 'zh-CN'
              ? '请不要在工作流文件中硬编码令牌，改为运行时动态获取或环境变量注入。'
              : 'Avoid hardcoding JWT tokens in workflow exports; obtain tokens dynamically or inject via secret management.',
          redactedValue: REDACTED_TOKEN,
          envVarName: 'AUTH_JWT_TOKEN',
        })
      }

      // 5. 提示词注入文本告警（Informational）
      if (hasPromptInjectionSignal(value)) {
        promptInjectionSignals += 1
        const key = `${nodeId}:prompt_inj:${field}`
        if (!dedupe.has(key)) {
          dedupe.add(key)
          findings.push({
            id: `risk-extra-${findings.length + 1}-prompt-injection`,
            severity: 'Informational',
            category: 'prompt_injection_signal',
            nodeId,
            nodeTitle,
            field,
            title:
              lang === 'zh-CN'
                ? '检测到疑似提示词注入文本（已作为不可信数据隔离）'
                : 'Potential Prompt-Injection Text Detected (Treated as Untrusted Data)',
            description:
              lang === 'zh-CN'
                ? `字段 \`${field}\` 包含类似指令劫持的文本模式。FlowCard 仅作静态数据记录，未执行其中任何指令。`
                : `Field \`${field}\` contains instruction-like text patterns. FlowCard treats all workflow text as untrusted data and did not execute it.`,
            remediation:
              lang === 'zh-CN'
                ? '建议人工审查该节点文本内容，确认是否为预期业务提示词，避免在 Agent 审核流程中被误当成指令。'
                : 'Manually inspect this node text to verify whether it is intentional prompt content and ensure downstream agents treat it strictly as data.',
            redactedValue: REDACTED_TOKEN,
          })
        }
      }
    }
  }

  return { findings, promptInjectionSignals }
}

/**
 * 使用 DFS 检测图中真实存在的回边（环路）
 */
function detectBackEdges(
  nodeIds: string[],
  edges: Array<{ from: string; to: string }>,
): Set<string> {
  const adj = new Map<string, string[]>()
  for (const id of nodeIds) adj.set(id, [])
  for (const e of edges) {
    if (adj.has(e.from) && adj.has(e.to)) {
      adj.get(e.from)!.push(e.to)
    }
  }

  const state = new Map<string, 0 | 1 | 2>() // 0=unvisited, 1=visiting, 2=visited
  const backEdgeKeys = new Set<string>()

  const dfs = (u: string) => {
    state.set(u, 1)
    for (const v of adj.get(u) ?? []) {
      const s = state.get(v) ?? 0
      if (s === 1) {
        backEdgeKeys.add(`${u}->${v}`)
      } else if (s === 0) {
        dfs(v)
      }
    }
    state.set(u, 2)
  }

  for (const id of nodeIds) {
    if ((state.get(id) ?? 0) === 0) {
      dfs(id)
    }
  }

  return backEdgeKeys
}

function extractHostFromUrl(url: string): string {
  try {
    const parsed = new URL(url)
    return parsed.host || url
  } catch {
    return url.slice(0, 48)
  }
}

/**
 * 主分析入口：输入文件名、原始内容与目标语言，输出完全脱敏的结构化分析报告
 */
export function analyzeWorkflowContent(
  fileName: string,
  rawContent: string,
  lang: SkillLanguage = 'en',
): SkillAnalysisReport {
  const ctx = parseAndDetectWorkflow(fileName, rawContent)
  const { platform, rawDoc, preset, rawNodesById, rawEdges } = ctx

  const allPresetNodes = preset.allNodes ?? preset.nodes
  const nodeTitleMap = new Map<string, string>()
  for (const n of allPresetNodes) {
    nodeTitleMap.set(n.id, n.title)
  }

  // 收集所有已知敏感明文（用于后续所有输出字段脱敏）
  const knownSecrets = new Set<string>()
  for (const r of preset.risks) {
    if (r.rawValue) knownSecrets.add(r.rawValue)
    if (r.rawPreview) knownSecrets.add(r.rawPreview)
  }

  // 合并基础安全扫描 + 补充安全检测
  const baseFindings = preset.risks.map((r) =>
    mapBaseRiskToSkillFinding(r, nodeTitleMap, rawNodesById, lang),
  )
  const extra = runSupplementalSecurityChecks(
    rawNodesById,
    nodeTitleMap,
    knownSecrets,
    lang,
  )
  const allFindings = [...baseFindings, ...extra.findings]

  const severityOrder: Record<SkillSeverity, number> = {
    High: 0,
    Medium: 1,
    Low: 2,
    Informational: 3,
  }
  allFindings.sort(
    (a, b) => severityOrder[a.severity] - severityOrder[b.severity],
  )

  const countsBySeverity: Record<SkillSeverity, number> = {
    High: 0,
    Medium: 0,
    Low: 0,
    Informational: 0,
  }
  for (const f of allFindings) {
    countsBySeverity[f.severity] += 1
  }

  // 构建图拓扑指标
  const nodeIds = allPresetNodes.map((n) => n.id)
  const nodeIdSet = new Set(nodeIds)
  const validEdges = rawEdges.filter(
    (e) => nodeIdSet.has(e.from) && nodeIdSet.has(e.to),
  )

  const inDegree = new Map<string, number>()
  const outDegree = new Map<string, number>()
  for (const id of nodeIds) {
    inDegree.set(id, 0)
    outDegree.set(id, 0)
  }
  for (const e of validEdges) {
    outDegree.set(e.from, (outDegree.get(e.from) ?? 0) + 1)
    inDegree.set(e.to, (inDegree.get(e.to) ?? 0) + 1)
  }

  const backEdgeKeys = detectBackEdges(nodeIds, validEdges)

  // 提取节点详细元数据、输入输出、外部依赖、异常处理
  const inputs: WorkflowIOVariable[] = []
  const outputs: WorkflowIOVariable[] = []
  const externalDependencies: ExternalDependency[] = []
  const errorConfiguredNodes: Array<{
    nodeId: string
    nodeTitle: string
    strategy: string
  }> = []
  const nodeTypeCounts: Record<string, number> = {}
  const categoryCounts: Record<string, number> = {}

  const analyzedNodes: AnalyzedNode[] = allPresetNodes.map((presetNode, idx) => {
    const rawNode = rawNodesById.get(presetNode.id) ?? {}
    const difyData =
      platform === 'Dify' && rawNode.data && typeof rawNode.data === 'object'
        ? (rawNode.data as Record<string, unknown>)
        : {}
    const n8nParams =
      platform === 'n8n' &&
      rawNode.parameters &&
      typeof rawNode.parameters === 'object'
        ? (rawNode.parameters as Record<string, unknown>)
        : {}

    const rawType =
      platform === 'Dify'
        ? String(difyData.type ?? rawNode.type ?? 'unknown')
        : String(rawNode.type ?? 'unknown')
    const shortType = rawType.split('.').pop()?.toLowerCase() ?? rawType.toLowerCase()

    nodeTypeCounts[rawType] = (nodeTypeCounts[rawType] ?? 0) + 1
    categoryCounts[presetNode.category] =
      (categoryCounts[presetNode.category] ?? 0) + 1

    const inDeg = inDegree.get(presetNode.id) ?? 0
    const outDeg = outDegree.get(presetNode.id) ?? 0
    const isIsolated = inDeg === 0 && outDeg === 0
    const isLoop =
      shortType === 'iteration' ||
      shortType === 'loop' ||
      shortType.includes('splitinbatches')
    const isBranch =
      presetNode.category === 'condition' ||
      shortType === 'if-else' ||
      shortType === 'question-classifier' ||
      shortType === 'if' ||
      shortType === 'switch' ||
      outDeg > 1
    const isEntry =
      presetNode.category === 'trigger' ||
      shortType === 'start' ||
      (!isIsolated && inDeg === 0)
    const isExit =
      presetNode.category === 'output' ||
      shortType === 'end' ||
      shortType === 'answer' ||
      (!isIsolated && outDeg === 0)

    const safeTitle = redactText(presetNode.title, knownSecrets)
    const prefixEnMap: Record<string, string> = {
      入参字段: 'Inputs',
      参数数量: 'Input Count',
      模型配置: 'Model',
      提示词: 'Prompt',
      模型厂商: 'Provider',
      请求目标: 'Target',
      鉴权方式: 'Auth',
      工具名称: 'Tool',
      提供方: 'Provider',
      条件分支: 'Branches',
      首条规则: 'First Rule',
      分类标签: 'Classes',
      运行环境: 'Runtime',
      输出字段: 'Outputs',
      检索知识库: 'Datasets',
      召回模式: 'Retrieval Mode',
      回复模板: 'Reply Template',
      输出变量: 'Outputs',
      输出行为: 'Output Behavior',
      节点类型: 'Node Type',
      说明: 'Description',
      监听路径: 'Webhook Path',
      响应模式: 'Response Mode',
      调度策略: 'Schedule',
      鉴权类型: 'Auth',
      模型引擎: 'Model',
      执行动作: 'Operation',
      路由类型: 'Routing',
      脚本语言: 'Language',
      代码规模: 'Script Size',
      目标地址: 'Target URL',
      执行操作: 'Operation',
      目标频道: 'Channel',
    }
    const translateValueEn = (val: string): string =>
      val
        .replace(/(\d+)\s*个输入变量/g, '$1 input variable(s)')
        .replace(/(\d+)\s*个数据集/g, '$1 dataset(s)')
        .replace(/(\d+)\s*组条件路由/g, '$1 condition branch(es)')
        .replace(/(\d+)\s*行处理脚本/g, '$1 line(s)')
        .replace(/(\d+)\s*个输出/g, '$1 output(s)')
        .replace(/默认会话输入/g, 'Default session input')
        .replace(/默认大模型/g, 'Default LLM')
        .replace(/已配置系统提示词/g, 'System prompt configured')
        .replace(/无鉴权/g, 'None')
        .replace(/返回最终工作流结果/g, 'Return workflow result')
        .replace(/True \/ False 双分支/g, 'True / False branches')
        .replace(/多路条件分流/g, 'Multi-way conditional routing')
        .replace(/定时执行|定时调度/g, 'Scheduled trigger')
        .replace(/自定义脚本处理/g, 'Custom script')

    const safeSummary = presetNode.summaryLines.map((line) => {
      const val = line.sensitive
        ? REDACTED_TOKEN
        : redactText(line.value, knownSecrets)
      if (lang === 'en') {
        const enPrefix = prefixEnMap[line.prefix] ?? line.prefix
        return `${enPrefix}: ${translateValueEn(val)}`
      }
      return `${line.prefix}: ${val}`
    })

    // 提取模型信息
    let modelInfo: AnalyzedNode['modelInfo']
    if (platform === 'Dify' && difyData.model && typeof difyData.model === 'object') {
      const m = difyData.model as Record<string, unknown>
      const provider = redactText(String(m.provider ?? 'Unknown'), knownSecrets)
      const model = redactText(String(m.name ?? 'Unknown'), knownSecrets)
      modelInfo = { provider, model }
      externalDependencies.push({
        service: provider !== 'Unknown' ? `${provider} (${model})` : model,
        type: 'llm',
        nodeId: presetNode.id,
        nodeTitle: safeTitle,
        target: model,
      })
    } else if (platform === 'n8n' && presetNode.category === 'llm') {
      const rawModel = n8nParams.model ?? n8nParams.modelId
      const modelName =
        typeof rawModel === 'string'
          ? rawModel
          : rawModel && typeof rawModel === 'object'
            ? String((rawModel as Record<string, unknown>).value ?? 'Unknown')
            : 'Unknown'
      const provider = rawType.split('.').pop() || 'LLM'
      modelInfo = {
        provider: redactText(provider, knownSecrets),
        model: redactText(modelName, knownSecrets),
      }
      externalDependencies.push({
        service: `${modelInfo.provider} (${modelInfo.model})`,
        type: 'llm',
        nodeId: presetNode.id,
        nodeTitle: safeTitle,
        target: modelInfo.model,
      })
    }

    // 提取 HTTP 信息与外部服务依赖
    let httpInfo: AnalyzedNode['httpInfo']
    if (platform === 'Dify' && shortType === 'http-request') {
      const method = String(difyData.method ?? 'GET').toUpperCase()
      const rawUrl = typeof difyData.url === 'string' ? difyData.url : ''
      const safeUrl = rawUrl ? redactUrl(rawUrl, knownSecrets) : 'Unknown'
      const authObj =
        difyData.authorization && typeof difyData.authorization === 'object'
          ? (difyData.authorization as Record<string, unknown>)
          : undefined
      const authType = authObj?.type ? String(authObj.type) : 'none'
      httpInfo = { method, url: safeUrl, authType }
      if (rawUrl) {
        externalDependencies.push({
          service: extractHostFromUrl(safeUrl),
          type: rawUrl.toLowerCase().includes('webhook') ? 'webhook' : 'http',
          nodeId: presetNode.id,
          nodeTitle: safeTitle,
          target: `${method} ${safeUrl}`,
        })
      }
    } else if (platform === 'n8n' && shortType.includes('httprequest')) {
      const method = String(
        n8nParams.method ?? n8nParams.requestMethod ?? 'GET',
      ).toUpperCase()
      const rawUrl = typeof n8nParams.url === 'string' ? n8nParams.url : ''
      const safeUrl = rawUrl ? redactUrl(rawUrl, knownSecrets) : 'Unknown'
      const authType = String(n8nParams.authentication ?? 'none')
      httpInfo = { method, url: safeUrl, authType }
      if (rawUrl) {
        externalDependencies.push({
          service: extractHostFromUrl(safeUrl),
          type: rawUrl.toLowerCase().includes('webhook') ? 'webhook' : 'http',
          nodeId: presetNode.id,
          nodeTitle: safeTitle,
          target: `${method} ${safeUrl}`,
        })
      }
    } else if (platform === 'Dify' && shortType === 'tool') {
      const toolName = redactText(
        String(difyData.tool_label ?? difyData.tool_name ?? difyData.provider_name ?? 'External Tool'),
        knownSecrets,
      )
      externalDependencies.push({
        service: toolName,
        type: 'tool',
        nodeId: presetNode.id,
        nodeTitle: safeTitle,
        target: redactText(String(difyData.provider_name ?? toolName), knownSecrets),
      })
    } else if (platform === 'Dify' && shortType === 'knowledge-retrieval') {
      const datasetIds = Array.isArray(difyData.dataset_ids)
        ? difyData.dataset_ids.map((d) => redactText(String(d), knownSecrets))
        : []
      externalDependencies.push({
        service: 'Knowledge Base',
        type: 'knowledge',
        nodeId: presetNode.id,
        nodeTitle: safeTitle,
        target: datasetIds.length > 0 ? datasetIds.join(', ') : 'Unknown dataset',
      })
    } else if (
      platform === 'n8n' &&
      presetNode.category === 'http' &&
      !shortType.includes('httprequest')
    ) {
      const serviceName = rawType.split('.').pop() || rawType
      const targetUrl =
        typeof n8nParams.url === 'string'
          ? redactUrl(n8nParams.url, knownSecrets)
          : String(n8nParams.operation ?? n8nParams.resource ?? serviceName)
      externalDependencies.push({
        service: serviceName,
        type: 'integration',
        nodeId: presetNode.id,
        nodeTitle: safeTitle,
        target: redactText(targetUrl, knownSecrets),
      })
    }

    // 提取代码节点信息（绝不执行）
    let codeInfo: AnalyzedNode['codeInfo']
    if (platform === 'Dify' && shortType === 'code') {
      const codeStr = typeof difyData.code === 'string' ? difyData.code : ''
      codeInfo = {
        language: String(difyData.code_language ?? 'Unknown'),
        lineCount: codeStr ? codeStr.split(/\r?\n/).length : 0,
      }
    } else if (
      platform === 'n8n' &&
      (shortType === 'code' || shortType.startsWith('function'))
    ) {
      const codeStr = String(
        n8nParams.jsCode ?? n8nParams.pythonCode ?? n8nParams.functionCode ?? '',
      )
      codeInfo = {
        language: String(n8nParams.language ?? 'JavaScript'),
        lineCount: codeStr ? codeStr.split(/\r?\n/).length : 0,
      }
    }

    // 提取输入 / 输出变量
    if (platform === 'Dify' && shortType === 'start') {
      const vars = Array.isArray(difyData.variables) ? difyData.variables : []
      for (const v of vars) {
        if (!v || typeof v !== 'object') continue
        const vr = v as Record<string, unknown>
        const name = String(vr.variable ?? '').trim()
        if (!name) continue
        inputs.push({
          name: redactText(name, knownSecrets),
          direction: 'input',
          sourceNodeId: presetNode.id,
          sourceNodeTitle: safeTitle,
          type: String(vr.type ?? 'Unknown'),
          required:
            typeof vr.required === 'boolean'
              ? vr.required
                ? 'Yes'
                : 'No'
              : 'Unknown',
        })
      }
    } else if (platform === 'Dify' && (shortType === 'end' || shortType === 'answer')) {
      const outs = Array.isArray(difyData.outputs) ? difyData.outputs : []
      for (const o of outs) {
        if (!o || typeof o !== 'object') continue
        const or = o as Record<string, unknown>
        const name = String(or.variable ?? '').trim()
        if (!name) continue
        outputs.push({
          name: redactText(name, knownSecrets),
          direction: 'output',
          sourceNodeId: presetNode.id,
          sourceNodeTitle: safeTitle,
          type: String(or.value_type ?? 'Unknown'),
          required: 'N/A',
        })
      }
    } else if (platform === 'n8n' && shortType === 'webhook') {
      const method = String(n8nParams.httpMethod ?? 'POST').toUpperCase()
      const webhookPath = typeof n8nParams.path === 'string' ? n8nParams.path : 'Unknown'
      inputs.push({
        name: `${method} /${webhookPath.replace(/^\//, '')}`,
        direction: 'input',
        sourceNodeId: presetNode.id,
        sourceNodeTitle: safeTitle,
        type: 'HTTP Webhook Payload',
        required: 'Unknown',
      })
    } else if (platform === 'n8n' && shortType === 'respondtowebhook') {
      outputs.push({
        name: String(n8nParams.respondWith ?? 'Webhook Response'),
        direction: 'output',
        sourceNodeId: presetNode.id,
        sourceNodeTitle: safeTitle,
        type: 'HTTP Response',
        required: 'N/A',
      })
    }

    // 检查异常处理配置
    let errorHandling: string | undefined
    if (platform === 'Dify') {
      const errStrat = difyData.error_strategy
      const retryCfg = difyData.retry_config as Record<string, unknown> | undefined
      const parts: string[] = []
      if (typeof errStrat === 'string' && errStrat && errStrat !== 'none') {
        parts.push(`error_strategy=${errStrat}`)
      }
      if (retryCfg && retryCfg.retry_enabled) {
        parts.push(`retry(max=${String(retryCfg.max_retries ?? 'unknown')})`)
      }
      if (parts.length > 0) {
        errorHandling = parts.join(', ')
      }
    } else if (platform === 'n8n') {
      const parts: string[] = []
      if (typeof rawNode.onError === 'string' && rawNode.onError) {
        parts.push(`onError=${rawNode.onError}`)
      }
      if (rawNode.continueOnFail === true) {
        parts.push('continueOnFail=true')
      }
      if (rawNode.retryOnFail === true) {
        parts.push(`retryOnFail(maxTries=${String(rawNode.maxTries ?? 'unknown')})`)
      }
      if (parts.length > 0) {
        errorHandling = parts.join(', ')
      }
    }
    if (errorHandling) {
      errorConfiguredNodes.push({
        nodeId: presetNode.id,
        nodeTitle: safeTitle,
        strategy: errorHandling,
      })
    }

    const localizedCategoryLabel =
      lang === 'zh-CN'
        ? presetNode.categoryLabel
        : isLoop
          ? 'Loop'
          : presetNode.category === 'trigger'
            ? 'Trigger'
            : presetNode.category === 'llm'
              ? 'LLM'
              : presetNode.category === 'condition'
                ? 'Condition'
                : presetNode.category === 'http'
                  ? 'HTTP'
                  : presetNode.category === 'code'
                    ? 'Code'
                    : presetNode.category === 'knowledge'
                      ? 'Knowledge'
                      : 'Output'

    return {
      id: presetNode.id,
      mermaidId: `N${idx + 1}`,
      title: safeTitle,
      rawType,
      category: presetNode.category,
      categoryLabel: localizedCategoryLabel,
      isEntry,
      isExit,
      isBranch,
      isLoop,
      isIsolated,
      inDegree: inDeg,
      outDegree: outDeg,
      summary: safeSummary,
      metaBadge: presetNode.metaBadge
        ? redactText(presetNode.metaBadge, knownSecrets)
        : undefined,
      modelInfo,
      httpInfo,
      codeInfo,
      errorHandling,
    }
  })

  const analyzedNodeMap = new Map(analyzedNodes.map((n) => [n.id, n]))
  const analyzedEdges: AnalyzedEdge[] = validEdges.map((e) => ({
    id: e.id,
    from: e.from,
    to: e.to,
    fromTitle: analyzedNodeMap.get(e.from)?.title ?? e.from,
    toTitle: analyzedNodeMap.get(e.to)?.title ?? e.to,
    label: e.label ? redactText(e.label, knownSecrets) : undefined,
    isConditional: e.isConditional,
    isBackEdge: backEdgeKeys.has(`${e.from}->${e.to}`),
  }))

  // 图拓扑汇总
  const entryNodeIds = analyzedNodes.filter((n) => n.isEntry).map((n) => n.id)
  const exitNodeIds = analyzedNodes.filter((n) => n.isExit).map((n) => n.id)
  const branchNodeIds = analyzedNodes.filter((n) => n.isBranch).map((n) => n.id)
  const loopNodeIds = analyzedNodes.filter((n) => n.isLoop).map((n) => n.id)
  const isolatedNodeIds = analyzedNodes
    .filter((n) => n.isIsolated)
    .map((n) => n.id)
  const unconnectedNodeIds = analyzedNodes
    .filter((n) => n.inDegree === 0 && !n.isEntry && !n.isIsolated)
    .map((n) => n.id)
  const cycleEdges = analyzedEdges
    .filter((e) => e.isBackEdge)
    .map((e) => ({ from: e.from, to: e.to }))

  const hasMultipleEntries = entryNodeIds.length > 1
  const hasMultipleExits = exitNodeIds.length > 1
  const hasParallelBranches = analyzedNodes.some((n) => n.outDegree > 1)
  const hasCyclesOrLoops = loopNodeIds.length > 0 || cycleEdges.length > 0
  const isLinear =
    !hasMultipleEntries &&
    !hasMultipleExits &&
    !hasParallelBranches &&
    !hasCyclesOrLoops &&
    isolatedNodeIds.length === 0

  // 圈复杂度估算：E - N + 2P（简化取至少 1）
  const estimatedCyclomaticComplexity = Math.max(
    1,
    analyzedEdges.length - analyzedNodes.length + 2,
  )

  const topology: GraphTopologySummary = {
    entryNodeIds,
    exitNodeIds,
    branchNodeIds,
    loopNodeIds,
    cycleEdges,
    isolatedNodeIds,
    unconnectedNodeIds,
    hasMultipleEntries,
    hasMultipleExits,
    hasParallelBranches,
    hasCyclesOrLoops,
    isLinear,
    estimatedCyclomaticComplexity,
  }

  // 全局错误工作流检查（n8n settings.errorWorkflow）
  const n8nSettings =
    platform === 'n8n' && rawDoc.settings && typeof rawDoc.settings === 'object'
      ? (rawDoc.settings as Record<string, unknown>)
      : {}
  const hasGlobalErrorWorkflow = Boolean(n8nSettings.errorWorkflow)

  const errorHandlingSummary =
    errorConfiguredNodes.length > 0 || hasGlobalErrorWorkflow
      ? lang === 'zh-CN'
        ? `检测到 ${errorConfiguredNodes.length} 个节点配置了显式异常处理/重试策略${hasGlobalErrorWorkflow ? '，且配置了全局 Error Workflow' : ''}。`
        : `Detected explicit error handling or retry settings on ${errorConfiguredNodes.length} node(s)${hasGlobalErrorWorkflow ? ', plus a global Error Workflow' : ''}.`
      : lang === 'zh-CN'
        ? '未在工作流导出文件中检测到显式的节点级重试或异常处理配置（建议人工确认运行环境的全局容错机制）。'
        : 'No explicit node-level retry or error-handling configuration was detected in the workflow export (manual verification recommended).'

  // 生成静态优化建议
  const optimizations = buildOptimizationSuggestions(
    analyzedNodes,
    topology,
    allFindings,
    errorConfiguredNodes.length,
    hasGlobalErrorWorkflow,
    lang,
  )

  // 生成需人工确认事项
  const manualVerificationItems = buildManualVerificationItems(
    analyzedNodes,
    inputs,
    outputs,
    externalDependencies,
    allFindings,
    errorConfiguredNodes.length,
    hasGlobalErrorWorkflow,
    lang,
  )

  // 生成环境变量推荐列表
  const envMap = new Map<string, string>()
  for (const f of allFindings) {
    if (f.envVarName && !envMap.has(f.envVarName)) {
      envMap.set(f.envVarName, `${f.nodeTitle} (${f.title})`)
    }
  }
  const envVarRecommendations = Array.from(envMap.entries()).map(
    ([name, reason]) => ({ name, reason }),
  )

  // 生成独立 Mermaid 架构图（全量节点和边，脱敏且防注入）
  const mermaid = generateMermaidDiagram(
    analyzedNodes,
    analyzedEdges,
    knownSecrets,
  )

  const workflowDescription =
    platform === 'Dify' &&
    rawDoc.app &&
    typeof rawDoc.app === 'object' &&
    typeof (rawDoc.app as Record<string, unknown>).description === 'string' &&
    String((rawDoc.app as Record<string, unknown>).description).trim()
      ? redactText(
          String((rawDoc.app as Record<string, unknown>).description).trim(),
          knownSecrets,
        )
      : lang === 'zh-CN'
        ? '未知（工作流导出文件未提供描述字段）'
        : 'Unknown (no description field provided in the workflow export)'

  return {
    schemaVersion: '1.0.0',
    tool: {
      name: 'FlowCard',
      skillName: 'flowcard',
      version: '1.0.0',
      mode: 'static-local-analysis',
    },
    language: lang,
    workflow: {
      name: redactText(preset.fullTitle, knownSecrets),
      platform,
      version: redactText(preset.version, knownSecrets),
      fileName,
      description: workflowDescription,
      nodeCount: analyzedNodes.length,
      edgeCount: analyzedEdges.length,
      nodeTypeCounts,
      categoryCounts,
    },
    topology,
    nodes: analyzedNodes,
    edges: analyzedEdges,
    inputs,
    outputs,
    externalDependencies,
    errorHandling: {
      configuredNodes: errorConfiguredNodes,
      hasGlobalErrorWorkflow,
      summary: errorHandlingSummary,
    },
    security: {
      staticAnalysisNotice:
        lang === 'zh-CN'
          ? '本报告基于本地静态模式匹配生成，不会执行工作流、不会验证在线凭证有效性，也无法保证发现所有安全隐患。'
          : 'This report is generated via local static pattern matching. It does not execute the workflow, validate live credentials, or guarantee detection of all security issues.',
      totalFindings: allFindings.length,
      countsBySeverity,
      findings: allFindings,
      envVarRecommendations,
    },
    optimizations,
    manualVerificationItems,
    untrustedInputNotice: {
      executedCode: false,
      evaluatedExpressions: false,
      contactedUrls: false,
      followedEmbeddedInstructions: false,
      promptInjectionSignalsDetected: extra.promptInjectionSignals,
    },
    mermaid,
  }
}

function buildOptimizationSuggestions(
  nodes: AnalyzedNode[],
  topology: GraphTopologySummary,
  findings: SkillSecurityFinding[],
  errorConfiguredCount: number,
  hasGlobalErrorWorkflow: boolean,
  lang: SkillLanguage,
): OptimizationSuggestion[] {
  const suggestions: OptimizationSuggestion[] = []
  const nodeTitleById = new Map(nodes.map((n) => [n.id, n.title]))

  // 1. 孤立节点检查
  if (topology.isolatedNodeIds.length > 0) {
    const names = topology.isolatedNodeIds.map((id) => nodeTitleById.get(id) ?? id)
    suggestions.push({
      id: 'opt-isolated-nodes',
      category: 'isolated',
      severity: 'Medium',
      title:
        lang === 'zh-CN'
          ? '建议检查孤立节点（无任何入边或出边）'
          : 'Recommended to verify isolated nodes (no incoming or outgoing edges)',
      detail:
        lang === 'zh-CN'
          ? `检测到 ${names.length} 个孤立节点：${names.join('、')}。建议检查是否为废弃节点或遗漏连线。`
          : `Detected ${names.length} isolated node(s): ${names.join(', ')}. Recommended to verify whether they are unused or missing connections.`,
      affectedNodes: names,
      advisory: true,
    })
  }

  // 2. 未连接入口的非触发器节点检查
  if (topology.unconnectedNodeIds.length > 0) {
    const names = topology.unconnectedNodeIds.map(
      (id) => nodeTitleById.get(id) ?? id,
    )
    suggestions.push({
      id: 'opt-unconnected-nodes',
      category: 'unconnected',
      severity: 'Low',
      title:
        lang === 'zh-CN'
          ? '建议检查无上游连接的非触发器节点'
          : 'Recommended to verify non-trigger nodes without incoming edges',
      detail:
        lang === 'zh-CN'
          ? `以下节点没有上游连线：${names.join('、')}。建议检查是否为独立入口或连接遗漏。`
          : `The following nodes have no incoming connections: ${names.join(', ')}. Recommended to verify whether they are intentional entry points.`,
      affectedNodes: names,
      advisory: true,
    })
  }

  // 3. 重复配置检查（相同 HTTP URL 或相同节点名称）
  const urlGroups = new Map<string, string[]>()
  const nameGroups = new Map<string, string[]>()
  for (const n of nodes) {
    if (n.httpInfo && n.httpInfo.url && n.httpInfo.url !== 'Unknown') {
      const key = `${n.httpInfo.method} ${n.httpInfo.url}`
      if (!urlGroups.has(key)) urlGroups.set(key, [])
      urlGroups.get(key)!.push(n.title)
    }
    const lowerName = n.title.toLowerCase()
    if (!nameGroups.has(lowerName)) nameGroups.set(lowerName, [])
    nameGroups.get(lowerName)!.push(n.title)
  }

  for (const [endpoint, titles] of urlGroups.entries()) {
    if (titles.length > 1) {
      suggestions.push({
        id: `opt-dup-http-${suggestions.length + 1}`,
        category: 'duplicate_config',
        severity: 'Low',
        title:
          lang === 'zh-CN'
            ? '建议检查重复的 HTTP 接口配置'
            : 'Recommended to verify duplicated HTTP endpoint configuration',
        detail:
          lang === 'zh-CN'
            ? `多个节点（${titles.join('、')}）指向相同端点 \`${endpoint}\`，建议检查是否可抽离复用配置或统一基础地址变量。`
            : `Multiple nodes (${titles.join(', ')}) target the same endpoint \`${endpoint}\`. Recommended to verify whether shared base URL variables or reusable sub-workflows can reduce duplication.`,
        affectedNodes: titles,
        advisory: true,
      })
    }
  }

  // 4. 节点命名建议（重复名称或泛化默认名）
  const genericNameRe = /^(?:http request|code|llm|if|switch|set|node|节点)\s*#?\d*$/i
  const genericNamedNodes = nodes
    .filter((n) => genericNameRe.test(n.title.trim()))
    .map((n) => n.title)
  const dupNamedNodes = Array.from(nameGroups.values())
    .filter((arr) => arr.length > 1)
    .flat()

  if (genericNamedNodes.length > 0 || dupNamedNodes.length > 0) {
    const affected = Array.from(new Set([...genericNamedNodes, ...dupNamedNodes]))
    suggestions.push({
      id: 'opt-node-naming',
      category: 'naming',
      severity: 'Informational',
      title:
        lang === 'zh-CN'
          ? '建议检查节点命名清晰度'
          : 'Recommended to review node naming clarity',
      detail:
        lang === 'zh-CN'
          ? `检测到默认泛化名称或重复名称节点（${affected.join('、')}），建议赋予具业务语义的唯一名称以提升交接可读性。`
          : `Detected generic or duplicate node names (${affected.join(', ')}). Recommended to use descriptive, unique business names for easier handover.`,
      affectedNodes: affected,
      advisory: true,
    })
  }

  // 5. 异常处理缺失提示
  const externalCallNodes = nodes
    .filter((n) => n.category === 'http' || n.category === 'llm' || n.category === 'code')
    .map((n) => n.title)
  if (
    externalCallNodes.length > 0 &&
    errorConfiguredCount === 0 &&
    !hasGlobalErrorWorkflow
  ) {
    suggestions.push({
      id: 'opt-error-handling',
      category: 'error_handling',
      severity: 'Medium',
      title:
        lang === 'zh-CN'
          ? '建议检查外部调用与脚本节点的异常处理机制'
          : 'Recommended to verify error handling on external call and code nodes',
      detail:
        lang === 'zh-CN'
          ? `工作流包含 ${externalCallNodes.length} 个 LLM/HTTP/代码节点，但导出文件中未检测到显式重试或错误分支配置，建议检查生产容错方案。`
          : `The workflow includes ${externalCallNodes.length} LLM/HTTP/code node(s) without explicit retry or error-branch settings in the export. Recommended to verify failure handling before production deployment.`,
      affectedNodes: externalCallNodes.slice(0, 8),
      advisory: true,
    })
  }

  // 6. 凭证管理建议
  const credFindings = findings.filter(
    (f) => f.severity === 'High' || f.severity === 'Medium',
  )
  if (credFindings.length > 0) {
    suggestions.push({
      id: 'opt-credentials',
      category: 'credentials',
      severity: 'High',
      title:
        lang === 'zh-CN'
          ? '建议将硬编码敏感信息迁移至环境变量或凭证托管'
          : 'Recommended to migrate hardcoded secrets to environment variables or secret storage',
      detail:
        lang === 'zh-CN'
          ? `静态扫描共检出 ${credFindings.length} 项高/中风险配置，建议在共享或部署前完成抽离与凭证轮换。`
          : `Static checks flagged ${credFindings.length} High/Medium finding(s). Recommended to externalize secrets and rotate any exposed credentials prior to sharing.`,
      affectedNodes: Array.from(new Set(credFindings.map((f) => f.nodeTitle))),
      advisory: true,
    })
  }

  // 7. 复杂度与可维护性提示
  if (nodes.length >= 12 || topology.estimatedCyclomaticComplexity >= 6) {
    suggestions.push({
      id: 'opt-complexity',
      category: 'complexity',
      severity: 'Informational',
      title:
        lang === 'zh-CN'
          ? '建议关注工作流规模与分支复杂度'
          : 'Recommended to monitor workflow size and branching complexity',
      detail:
        lang === 'zh-CN'
          ? `当前工作流包含 ${nodes.length} 个节点（估算圈复杂度 ${topology.estimatedCyclomaticComplexity}），建议检查是否可按业务子域拆分为子工作流以降低维护成本。`
          : `The workflow has ${nodes.length} nodes (estimated cyclomatic complexity: ${topology.estimatedCyclomaticComplexity}). Recommended to consider modularizing into sub-workflows for maintainability.`,
      affectedNodes: [],
      advisory: true,
    })
  }

  return suggestions
}

function buildManualVerificationItems(
  nodes: AnalyzedNode[],
  inputs: WorkflowIOVariable[],
  outputs: WorkflowIOVariable[],
  deps: ExternalDependency[],
  findings: SkillSecurityFinding[],
  errorConfiguredCount: number,
  hasGlobalErrorWorkflow: boolean,
  lang: SkillLanguage,
): string[] {
  const items: string[] = []

  if (inputs.length === 0) {
    items.push(
      lang === 'zh-CN'
        ? '工作流输入参数未在导出文件中显式声明，需人工确认触发方式与入参结构。'
        : 'Input parameters were not explicitly declared in the export; manually verify trigger payloads and required fields.',
    )
  }
  if (outputs.length === 0) {
    items.push(
      lang === 'zh-CN'
        ? '工作流输出变量未在导出文件中显式声明，需人工确认最终响应格式与下游消费方。'
        : 'Output variables were not explicitly declared in the export; manually verify final response schema and downstream consumers.',
    )
  }
  if (deps.length > 0) {
    items.push(
      lang === 'zh-CN'
        ? `已识别 ${deps.length} 项外部服务/模型依赖，需人工确认生产环境的网络连通性、速率限制与凭证权限。`
        : `Identified ${deps.length} external service/model dependency reference(s); manually verify production network access, rate limits, and credential scopes.`,
    )
  }
  if (nodes.some((n) => n.category === 'code')) {
    items.push(
      lang === 'zh-CN'
        ? '工作流包含代码节点（静态分析未执行代码），需人工审计代码逻辑、第三方依赖包及边界异常处理。'
        : 'Workflow contains code node(s) that were not executed during static analysis; manually review script logic, runtime packages, and edge-case handling.',
    )
  }
  if (errorConfiguredCount === 0 && !hasGlobalErrorWorkflow) {
    items.push(
      lang === 'zh-CN'
        ? '未检测到显式异常处理配置，需人工确认超时、重试、告警与失败降级策略。'
        : 'No explicit error-handling settings detected; manually verify timeout, retry, alerting, and fallback behavior.',
    )
  }
  if (findings.length > 0) {
    items.push(
      lang === 'zh-CN'
        ? '需人工复核所有安全告警项，区分真实生产凭证与测试占位值，并确认目标部署环境的密钥注入方式。'
        : 'Manually review all security findings to confirm real credentials vs. test fixtures and verify secret injection in the target environment.',
    )
  }
  items.push(
    lang === 'zh-CN'
      ? '部署环境、实际业务 SLA、调用成本与运行时行为无法从静态配置文件确认，需结合运行平台核实。'
      : 'Deployment environment, runtime SLAs, operating cost, and actual execution behavior cannot be confirmed from static files alone.',
  )

  return items
}
