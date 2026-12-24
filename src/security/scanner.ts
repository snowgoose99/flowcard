import { RiskCategory, SecurityRisk } from '../types/workflow'

export interface ScanNodeInput {
  id: string
  /** 节点类型短标签（如 LLM / HTTP / 代码） */
  label: string
  /** 节点标题 */
  title: string
  /** 节点原始配置对象 */
  rawObject: unknown
}

const SAFE_EXPRESSION_RE =
  /^\s*(?:=?\{\{[\s\S]*\}\}|\$\{[\s\S]*\}|\$(?:env|vars|credentials|secrets|json)\b|process\.env\.|<[^>]+>|\*{3,}|x{3,})/i

const PLACEHOLDER_VALUE_RE =
  /^(?:your[_-]?.*|replace[_-]?.*|example[_-]?.*|placeholder|changeme|dummy|test|none|null|undefined|true|false|bearer\s*\{\{.*\}\}|bearer\s*\$\{.*\})$/i

const IGNORED_EMAIL_DOMAINS = new Set([
  'example.com',
  'example.org',
  'example.net',
  'test.com',
  'test.local',
  'placeholder.com',
  'domain.com',
  'your-domain.com',
  'yourdomain.com',
  'company.com',
  'localhost',
])

const SENSITIVE_KEY_RE =
  /(?:^|[_.\-\s])(password|passwd|pwd|secret|api[_-]?key|apikey|access[_-]?key|private[_-]?key|client[_-]?secret|token|authorization|auth[_-]?token)(?:$|[_.\-\s])/i

const API_KEY_PATTERNS: Array<{
  regex: RegExp
  title: string
  envVar: string
  detail: string
  placeholder: string
  isBearer?: boolean
}> = [
  {
    regex: /\bsk-(?:proj-|ant-api\d+-|live-|test-)?[A-Za-z0-9_-]{16,}\b/g,
    title: '明文 API Key',
    envVar: 'OPENAI_API_KEY',
    detail: '检测到明文大模型或服务 API Key（sk-...），外发分享将导致额度盗刷或数据泄露。',
    placeholder: '{{REDACTED_API_KEY}}',
  },
  {
    regex: /\bAIza[0-9A-Za-z_-]{20,}\b/g,
    title: 'Google API Key',
    envVar: 'GOOGLE_API_KEY',
    detail: '检测到明文 Google API Key（AIza...），存在未授权调用风险。',
    placeholder: '{{REDACTED_API_KEY}}',
  },
  {
    regex: /\b(?:ghp_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,})\b/g,
    title: 'GitHub 访问令牌',
    envVar: 'GITHUB_TOKEN',
    detail: '检测到明文 GitHub Personal Access Token，可能导致代码仓库权限泄露。',
    placeholder: '{{REDACTED_API_KEY}}',
  },
  {
    regex: /\bBearer\s+(?!\{\{|\$\{)[A-Za-z0-9._\-]{12,}\b/g,
    title: '明文 Bearer Token',
    envVar: 'API_BEARER_TOKEN',
    detail: '请求头或配置中硬编码了 Bearer 鉴权令牌，建议迁移至环境变量或凭证托管。',
    placeholder: 'Bearer {{REDACTED_API_KEY}}',
    isBearer: true,
  },
]

const WEBHOOK_PATTERNS: Array<{
  regex: RegExp
  vendor: string
  envVar: string
}> = [
  {
    regex: /https?:\/\/open\.(?:feishu\.cn|larksuite\.com)\/open-apis\/bot\/v2\/hook\/[A-Za-z0-9\-_]+/gi,
    vendor: '飞书机器人',
    envVar: 'FEISHU_WEBHOOK_URL',
  },
  {
    regex: /https?:\/\/oapi\.dingtalk\.com\/robot\/send\?[^\s"'`<>]*access_token=[A-Za-z0-9\-_]+[^\s"'`<>]*/gi,
    vendor: '钉钉机器人',
    envVar: 'DINGTALK_WEBHOOK_URL',
  },
  {
    regex: /https?:\/\/qyapi\.weixin\.qq\.com\/cgi-bin\/webhook\/send\?[^\s"'`<>]*key=[A-Za-z0-9\-_]+[^\s"'`<>]*/gi,
    vendor: '企业微信机器人',
    envVar: 'WECOM_WEBHOOK_URL',
  },
  {
    regex: /https?:\/\/hooks\.slack\.com\/services\/[A-Za-z0-9/_-]+/gi,
    vendor: 'Slack',
    envVar: 'SLACK_WEBHOOK_URL',
  },
  {
    regex: /https?:\/\/(?:discord\.com|discordapp\.com)\/api\/webhooks\/\d+\/[A-Za-z0-9_\-]+/gi,
    vendor: 'Discord',
    envVar: 'DISCORD_WEBHOOK_URL',
  },
]

const INTERNAL_URL_RE =
  /(?:https?:\/\/)?(?:(?:10\.\d{1,3}\.\d{1,3}\.\d{1,3})|(?:172\.(?:1[6-9]|2\d|3[01])\.\d{1,3}\.\d{1,3})|(?:192\.168\.\d{1,3}\.\d{1,3})|(?:127\.0\.0\.1)|(?:localhost))(?::\d{2,5})?(?:\/[^\s"'`<>]*)?/gi

const PHONE_RE = /(?<![\dA-Za-z])1[3-9]\d{9}(?![\dA-Za-z])/g

const EMAIL_RE =
  /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g

function isSafeOrPlaceholder(val: string): boolean {
  const trimmed = val.trim()
  if (!trimmed || trimmed.length < 4) return true
  if (SAFE_EXPRESSION_RE.test(trimmed)) return true
  if (PLACEHOLDER_VALUE_RE.test(trimmed)) return true
  if (/\{\{REDACTED_[A-Z0-9_]+\}\}/.test(trimmed)) return true
  return false
}

function isValidIpv4Octets(str: string): boolean {
  const ipMatch = str.match(/(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})/)
  if (!ipMatch) return true // localhost
  return ipMatch.slice(1, 5).every((part) => {
    const n = Number(part)
    return n >= 0 && n <= 255
  })
}

export function formatRawPreview(raw: string, maxLen = 34): string {
  const clean = raw.replace(/\s+/g, ' ').trim()
  if (clean.length <= maxLen) return clean
  const head = Math.max(12, Math.floor(maxLen * 0.6))
  const tail = Math.max(6, maxLen - head - 3)
  return `${clean.slice(0, head)}...${clean.slice(-tail)}`
}

function deriveEnvVarFromKey(keyName: string): string {
  const normalized = keyName
    .replace(/[^A-Za-z0-9]+/g, '_')
    .replace(/([a-z0-9])([A-Z])/g, '$1_$2')
    .toUpperCase()
    .replace(/^_+|_+$/g, '')
  if (!normalized || normalized.length < 3) return 'WORKFLOW_SECRET'
  return normalized.slice(0, 32)
}

interface StringEntry {
  keyName: string
  value: string
}

function collectStrings(
  obj: unknown,
  keyName = '',
  out: StringEntry[] = [],
  depth = 0,
): StringEntry[] {
  if (depth > 16 || obj === null || obj === undefined) return out
  if (typeof obj === 'string') {
    if (obj.trim().length > 0) {
      out.push({ keyName, value: obj })
    }
    return out
  }
  if (Array.isArray(obj)) {
    for (let i = 0; i < obj.length; i++) {
      collectStrings(obj[i], keyName, out, depth + 1)
    }
    return out
  }
  if (typeof obj === 'object') {
    const record = obj as Record<string, unknown>
    // 兼容 n8n / Dify 常见的 { name: 'Authorization', value: '...' } 键值对结构
    if (
      typeof record.name === 'string' &&
      typeof record.value === 'string' &&
      record.value.trim().length > 0
    ) {
      out.push({ keyName: record.name, value: record.value })
    }
    if (
      typeof record.key === 'string' &&
      typeof record.value === 'string' &&
      record.value.trim().length > 0
    ) {
      out.push({ keyName: record.key, value: record.value })
    }
    for (const [k, v] of Object.entries(record)) {
      if (k === 'position' || k === 'positionAbsolute' || k === 'width' || k === 'height') {
        continue
      }
      collectStrings(v, k, out, depth + 1)
    }
  }
  return out
}

interface CandidateRisk {
  nodeId: string
  nodeLabel: string
  category: RiskCategory
  severity: 'high' | 'medium'
  title: string
  detail: string
  rawValue: string
  sanitizedPlaceholder: string
  envVarName: string
  suggestion: string
}

function scanTextForPatternRisks(
  text: string,
  nodeId: string,
  nodeLabel: string,
  candidates: CandidateRisk[],
) {
  if (!text || text.length < 5) return

  // 1. API Keys
  for (const rule of API_KEY_PATTERNS) {
    rule.regex.lastIndex = 0
    let match: RegExpExecArray | null
    while ((match = rule.regex.exec(text)) !== null) {
      const rawValue = match[0]
      if (isSafeOrPlaceholder(rawValue)) continue
      candidates.push({
        nodeId,
        nodeLabel,
        category: 'api_key',
        severity: 'high',
        title: rule.title,
        detail: rule.detail,
        rawValue,
        sanitizedPlaceholder: rule.placeholder,
        envVarName: rule.envVar,
        suggestion: `迁移至环境变量或凭证托管服务，通过 {{${rule.envVar}}} 引用。`,
      })
    }
  }

  // 2. 企业群 / 通用 Webhook
  for (const rule of WEBHOOK_PATTERNS) {
    rule.regex.lastIndex = 0
    let match: RegExpExecArray | null
    while ((match = rule.regex.exec(text)) !== null) {
      const rawValue = match[0].replace(/[),.;]+$/, '')
      if (isSafeOrPlaceholder(rawValue)) continue
      candidates.push({
        nodeId,
        nodeLabel,
        category: 'webhook',
        severity: 'high',
        title: `${rule.vendor} Webhook`,
        detail: `暴露了包含真实 Token 的 ${rule.vendor} 推送地址，外部人员可向群聊恶意刷屏。`,
        rawValue,
        sanitizedPlaceholder: '{{REDACTED_WEBHOOK_URL}}',
        envVarName: rule.envVar,
        suggestion: `将 Webhook 地址抽离至环境变量 {{${rule.envVar}}}，避免随配置文件外发。`,
      })
    }
  }

  // 3. 内网与本地地址
  INTERNAL_URL_RE.lastIndex = 0
  let internalMatch: RegExpExecArray | null
  while ((internalMatch = INTERNAL_URL_RE.exec(text)) !== null) {
    const rawValue = internalMatch[0].replace(/[),.;]+$/, '')
    if (!isValidIpv4Octets(rawValue)) continue
    // 排除纯 localhost 没有协议且没有端口的普通说明文字（如 "Run on localhost"）
    if (/^localhost$/i.test(rawValue)) continue
    // 避免与纯版本号混淆（如 10.0.0.1 前后有 v 或 version 字样）
    const startIdx = internalMatch.index
    const prevChar = startIdx > 0 ? text[startIdx - 1] : ''
    if (prevChar === 'v' || prevChar === 'V') continue

    candidates.push({
      nodeId,
      nodeLabel,
      category: 'internal_url',
      severity: 'medium',
      title: '内网 / 本地地址',
      detail: `暴露了内网或本地服务地址（${formatRawPreview(rawValue, 26)}），存在内网拓扑泄露风险。`,
      rawValue,
      sanitizedPlaceholder: '{{REDACTED_INTERNAL_URL}}',
      envVarName: 'INTERNAL_SERVICE_URL',
      suggestion: '对外交付与分享前隐藏内网 IP、端口及内部路径，改用环境变量占位。',
    })
  }

  // 4. 中国大陆手机号
  PHONE_RE.lastIndex = 0
  let phoneMatch: RegExpExecArray | null
  while ((phoneMatch = PHONE_RE.exec(text)) !== null) {
    const rawValue = phoneMatch[0]
    candidates.push({
      nodeId,
      nodeLabel,
      category: 'phone',
      severity: 'medium',
      title: '个人手机号',
      detail: '配置中出现明文中国大陆手机号，对外传播存在个人隐私泄露风险。',
      rawValue,
      sanitizedPlaceholder: '{{REDACTED_PHONE}}',
      envVarName: 'CONTACT_PHONE',
      suggestion: '使用脱敏占位符替换真实手机号，或运行时动态传入接收人信息。',
    })
  }

  // 5. 常见邮箱地址（排除占位符域名）
  EMAIL_RE.lastIndex = 0
  let emailMatch: RegExpExecArray | null
  while ((emailMatch = EMAIL_RE.exec(text)) !== null) {
    const rawValue = emailMatch[0]
    const domain = rawValue.split('@')[1]?.toLowerCase() ?? ''
    if (IGNORED_EMAIL_DOMAINS.has(domain) || domain.endsWith('.example.com')) {
      continue
    }
    candidates.push({
      nodeId,
      nodeLabel,
      category: 'email',
      severity: 'medium',
      title: '明文邮箱地址',
      detail: `配置中包含真实邮箱地址（${formatRawPreview(rawValue, 26)}），存在隐私与垃圾邮件风险。`,
      rawValue,
      sanitizedPlaceholder: '{{REDACTED_EMAIL}}',
      envVarName: 'NOTIFICATION_EMAIL',
      suggestion: '对外分享时替换为环境变量或占位邮箱地址。',
    })
  }
}

/**
 * 扫描所有节点配置与原始文件内容，检出高频安全风险并绑定到节点 ID
 */
export function scanWorkflowSecurity(
  nodes: ScanNodeInput[],
  rawContent: string,
): SecurityRisk[] {
  const candidates: CandidateRisk[] = []

  // 第一阶段：逐节点扫描（精确绑定到对应 nodeId）
  for (const node of nodes) {
    const entries = collectStrings(node.rawObject)
    const nodeMatchedValues = new Set<string>()

    // 先跑正则模式匹配（API Key / Webhook / 内网 / 手机 / 邮箱）
    for (const entry of entries) {
      const beforeCount = candidates.length
      scanTextForPatternRisks(entry.value, node.id, node.label, candidates)
      for (let i = beforeCount; i < candidates.length; i++) {
        nodeMatchedValues.add(candidates[i].rawValue)
      }
    }

    // 再跑第 6 类：硬编码密码/密钥字段检查
    for (const entry of entries) {
      if (!entry.keyName || !SENSITIVE_KEY_RE.test(entry.keyName)) continue
      const trimmed = entry.value.trim()
      if (isSafeOrPlaceholder(trimmed)) continue
      // 如果整个值或其子串已经被上面的高优规则命中，避免重复报告
      if (
        nodeMatchedValues.has(trimmed) ||
        Array.from(nodeMatchedValues).some(
          (matched) => trimmed.includes(matched) || matched.includes(trimmed),
        )
      ) {
        continue
      }
      // 忽略超长多行 prompt 文本（防止恰好字段名含 token 如 max_tokens 或说明文案误报）
      if (trimmed.length > 160 || trimmed.includes('\n')) continue
      // 忽略纯数字（如 max_tokens: "4096"）
      if (/^\d+$/.test(trimmed)) continue

      const envVar = deriveEnvVarFromKey(entry.keyName)
      const isAuthHeader = /^bearer\s+/i.test(trimmed)
      candidates.push({
        nodeId: node.id,
        nodeLabel: node.label,
        category: 'hardcoded_secret',
        severity: 'high',
        title: `硬编码密钥 (${entry.keyName})`,
        detail: `字段 "${entry.keyName}" 中检测到非环境变量格式的明文凭证，存在敏感信息泄露风险。`,
        rawValue: trimmed,
        sanitizedPlaceholder: isAuthHeader
          ? 'Bearer {{REDACTED_SECRET}}'
          : '{{REDACTED_SECRET}}',
        envVarName: envVar,
        suggestion: `改为通过环境变量 {{${envVar}}} 或平台凭证管理注入，避免明文写入配置文件。`,
      })
      nodeMatchedValues.add(trimmed)
    }
  }

  // 第二阶段：对全文 rawContent 做兜底扫描（捕获顶层配置或环境变量默认值里的敏感信息）
  const fallbackNode = nodes[0]
  if (fallbackNode && rawContent) {
    const existingRawValues = new Set(candidates.map((c) => c.rawValue))
    const globalCandidates: CandidateRisk[] = []
    scanTextForPatternRisks(
      rawContent,
      fallbackNode.id,
      fallbackNode.label,
      globalCandidates,
    )
    for (const gc of globalCandidates) {
      if (
        !existingRawValues.has(gc.rawValue) &&
        !Array.from(existingRawValues).some(
          (v) => v.includes(gc.rawValue) || gc.rawValue.includes(v),
        )
      ) {
        candidates.push(gc)
        existingRawValues.add(gc.rawValue)
      }
    }
  }

  // 第三阶段：按 (nodeId, rawValue) 去重，并生成最终 SecurityRisk 列表
  const seen = new Set<string>()
  const risks: SecurityRisk[] = []

  for (const item of candidates) {
    const dedupeKey = `${item.nodeId}::${item.rawValue}`
    if (seen.has(dedupeKey)) continue
    seen.add(dedupeKey)

    risks.push({
      id: `risk-${risks.length + 1}-${item.category}`,
      nodeId: item.nodeId,
      nodeLabel: item.nodeLabel,
      category: item.category,
      severity: item.severity,
      title: item.title,
      detail: item.detail,
      rawPreview: formatRawPreview(item.rawValue, 32),
      rawValue: item.rawValue,
      sanitizedPlaceholder: item.sanitizedPlaceholder,
      envVarName: item.envVarName,
      suggestion: item.suggestion,
    })
  }

  // 高危优先排序
  risks.sort((a, b) => {
    if (a.severity === b.severity) return 0
    return a.severity === 'high' ? -1 : 1
  })

  return risks
}

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

/**
 * 将原始工作流文本中的所有敏感明文精准替换为规范占位符，
 * 确保导出后的 YAML / JSON 文件结构完整、语法合法。
 */
export function sanitizeRawContent(
  rawContent: string,
  risks: SecurityRisk[],
  format: 'yaml' | 'json',
): string {
  if (!rawContent || risks.length === 0) return rawContent

  // 收集去重后的替换对，按原始字符串长度降序排列（防止短子串截断长串）
  const pairMap = new Map<string, string>()
  for (const risk of risks) {
    const raw = risk.rawValue || risk.rawPreview
    if (!raw) continue
    if (!pairMap.has(raw)) {
      pairMap.set(raw, risk.sanitizedPlaceholder)
    }
  }

  const sortedPairs = Array.from(pairMap.entries()).sort(
    (a, b) => b[0].length - a[0].length,
  )

  let output = rawContent

  for (const [raw, placeholder] of sortedPairs) {
    if (format === 'yaml') {
      // 若 YAML 中该值紧邻 ": " 且未被引号包裹，且占位符以 "{" 开头，则自动加双引号防止 YAML 语法报错
      const bareYamlValueRe = new RegExp(
        `(:[ \\t]+)${escapeRegExp(raw)}(?=[ \\t]*(?:\\r?\\n|$|#))`,
        'g',
      )
      output = output.replace(bareYamlValueRe, (_, prefix: string) => {
        const safeVal = placeholder.startsWith('{')
          ? `"${placeholder}"`
          : placeholder
        return `${prefix}${safeVal}`
      })
    }

    // 常规全局替换（涵盖引号内值、多行块文本、JSON 字符串等）
    output = output.split(raw).join(placeholder)
  }

  return output
}

/**
 * 生成脱敏导出文件名：<原文件名>.sanitized.<原后缀>
 */
export function buildSanitizedDownloadName(fileName: string): string {
  const lastDot = fileName.lastIndexOf('.')
  if (lastDot <= 0) {
    return `${fileName}.sanitized.txt`
  }
  const base = fileName.slice(0, lastDot)
  const ext = fileName.slice(lastDot + 1)
  return `${base}.sanitized.${ext}`
}
