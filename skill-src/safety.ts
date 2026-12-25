import * as fs from 'node:fs'
import * as path from 'node:path'

/** 最大允许输入文件体积：5 MB */
export const MAX_INPUT_FILE_BYTES = 5 * 1024 * 1024

/** 最大允许嵌套深度，防止极端深层嵌套导致栈溢出或 DoS */
export const MAX_NESTING_DEPTH = 64

/** 最大允许 YAML 锚点 / 别名数量，防止 Billion Laughs 类型的别名展开炸弹 */
export const MAX_YAML_ANCHORS = 50
export const MAX_YAML_ALIASES = 100

/** 默认敏感值替换标记 */
export const REDACTED_TOKEN = '[REDACTED]'

/**
 * 检查原始文本字节数是否超出安全限制
 */
export function assertFileSizeWithinLimit(
  byteLength: number,
  maxBytes = MAX_INPUT_FILE_BYTES,
): void {
  if (byteLength > maxBytes) {
    const mb = (byteLength / (1024 * 1024)).toFixed(2)
    const limitMb = (maxBytes / (1024 * 1024)).toFixed(2)
    throw new Error(
      `Input file size (${mb} MB) exceeds the safety limit of ${limitMb} MB.`,
    )
  }
}

/**
 * 静态检查 YAML 文本中的锚点与别名密度，防御 YAML 别名展开攻击（YAML bomb）
 */
export function assertSafeYamlStructure(rawContent: string): void {
  // 粗粒度统计行内或值位的 &anchor 与 *alias 出现次数（排除纯注释行）
  let anchorCount = 0
  let aliasCount = 0
  const lines = rawContent.split(/\r?\n/)

  for (const line of lines) {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith('#')) continue
    const anchors = line.match(/(?:^|[\s,:[\]{}])&[A-Za-z0-9_-]+/g)
    if (anchors) anchorCount += anchors.length
    const aliases = line.match(/(?:^|[\s,:[\]{}])\*[A-Za-z0-9_-]+/g)
    if (aliases) aliasCount += aliases.length

    if (anchorCount > MAX_YAML_ANCHORS || aliasCount > MAX_YAML_ALIASES) {
      throw new Error(
        `YAML alias/anchor expansion limit exceeded (anchors: ${anchorCount}, aliases: ${aliasCount}). Rejected for safety.`,
      )
    }
  }
}

/**
 * 递归检查已解析对象的最大嵌套深度，防止过深嵌套引发异常
 */
export function assertSafeNestingDepth(
  value: unknown,
  maxDepth = MAX_NESTING_DEPTH,
): void {
  const stack: Array<{ node: unknown; depth: number }> = [
    { node: value, depth: 0 },
  ]
  const seenObjects = new Set<unknown>()

  while (stack.length > 0) {
    const { node, depth } = stack.pop()!
    if (depth > maxDepth) {
      throw new Error(
        `Workflow structure exceeds maximum safe nesting depth (${maxDepth}).`,
      )
    }
    if (!node || typeof node !== 'object') continue

    // 防止因 YAML 别名导致的循环引用无限遍历
    if (seenObjects.has(node)) continue
    seenObjects.add(node)

    if (Array.isArray(node)) {
      for (let i = 0; i < node.length; i++) {
        stack.push({ node: node[i], depth: depth + 1 })
      }
    } else {
      for (const v of Object.values(node as Record<string, unknown>)) {
        stack.push({ node: v, depth: depth + 1 })
      }
    }
  }
}

/**
 * 校验并规范化输出目录，防止路径越界或覆盖输入文件
 */
export function resolveSafeOutputDir(
  outputArg: string,
  inputFilePath: string,
  cwd = process.cwd(),
): string {
  if (!outputArg || !outputArg.trim()) {
    throw new Error('Output directory path cannot be empty.')
  }
  if (outputArg.includes('\0')) {
    throw new Error('Output path contains invalid null byte.')
  }

  const resolvedOutput = path.resolve(cwd, outputArg)
  const resolvedInput = path.resolve(cwd, inputFilePath)

  // 禁止输出路径与输入文件完全一致
  if (resolvedOutput.toLowerCase() === resolvedInput.toLowerCase()) {
    throw new Error('Output path must not overwrite the input workflow file.')
  }

  return resolvedOutput
}

/**
 * 确保写入的目标文件严格位于允许的输出目录内部且不会覆盖输入文件
 */
export function resolveSafeOutputFile(
  outputDir: string,
  fileName: string,
  inputFilePath: string,
): string {
  const safeBase = path.basename(fileName)
  const target = path.resolve(outputDir, safeBase)
  const relative = path.relative(outputDir, target)

  if (
    relative.startsWith('..') ||
    path.isAbsolute(relative) ||
    target.toLowerCase() === path.resolve(inputFilePath).toLowerCase()
  ) {
    throw new Error(`Unsafe output file path rejected: ${fileName}`)
  }

  return target
}

const WINDOWS_RESERVED_NAME_RE = /^(?:con|prn|aux|nul|com[1-9]|lpt[1-9])$/i

/**
 * 将工作流名称清洗为安全的目录名片段（脱敏、防路径跳转、跨平台兼容）
 */
export function sanitizeWorkflowSlug(
  rawName: string,
  knownSecrets: Iterable<string> = [],
): string {
  // 先脱敏，避免工作流名称中包含的敏感信息进入目录名
  const redacted = redactText(rawName ?? '', knownSecrets)
    .replace(/\[REDACTED\]/gi, 'redacted')
    .replace(/\.\.+/g, '-')
    .replace(/[\\/:*?"<>|\x00-\x1f]/g, '-')
    .replace(/[\s]+/g, '-')
    .replace(/[^\p{L}\p{N}_-]+/gu, '-')
    .replace(/-+/g, '-')
    .replace(/^[-_.]+|[-_.]+$/g, '')
    .slice(0, 48)
    .replace(/^[-_.]+|[-_.]+$/g, '')

  if (!redacted || WINDOWS_RESERVED_NAME_RE.test(redacted)) {
    return 'workflow'
  }
  return redacted
}

/**
 * 为默认输出创建唯一目录：reports/<sanitized-workflow-name>-<timestamp>/
 * 同一秒甚至同一毫秒内重复执行也会通过递增后缀避免冲突与覆盖。
 */
export function resolveUniqueDefaultOutputDir(
  workflowName: string,
  inputFilePath: string,
  knownSecrets: Iterable<string> = [],
  cwd = process.cwd(),
): string {
  const reportsRoot = resolveSafeOutputDir('reports', inputFilePath, cwd)
  const slug = sanitizeWorkflowSlug(workflowName, knownSecrets)

  const now = new Date()
  const pad2 = (n: number) => String(n).padStart(2, '0')
  const pad3 = (n: number) => String(n).padStart(3, '0')
  const ts =
    `${now.getFullYear()}${pad2(now.getMonth() + 1)}${pad2(now.getDate())}` +
    `-${pad2(now.getHours())}${pad2(now.getMinutes())}${pad2(now.getSeconds())}` +
    `-${pad3(now.getMilliseconds())}`

  let attempt = 0
  while (attempt < 1000) {
    const suffix = attempt === 0 ? '' : `-${attempt + 1}`
    const dirName = `${slug}-${ts}${suffix}`
    const candidate = path.resolve(reportsRoot, dirName)
    const rel = path.relative(reportsRoot, candidate)
    if (rel.startsWith('..') || path.isAbsolute(rel)) {
      throw new Error('Generated report directory escaped reports root.')
    }
    if (!fs.existsSync(candidate)) {
      return candidate
    }
    attempt += 1
  }

  throw new Error('Unable to allocate a unique output directory after 1000 attempts.')
}

const GENERIC_SECRET_PATTERNS: RegExp[] = [
  /\bsk-(?:proj-|ant-api\d+-|live-|test-)?[A-Za-z0-9_-]{16,}\b/g,
  /\bAIza[0-9A-Za-z_-]{20,}\b/g,
  /\b(?:ghp_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,})\b/g,
  /\bAKIA[0-9A-Z]{16}\b/g,
  /\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\b/g,
  /\bBearer\s+(?!\{\{|\$\{|\[REDACTED\])[A-Za-z0-9._\-]{12,}\b/gi,
  /https?:\/\/open\.(?:feishu\.cn|larksuite\.com)\/open-apis\/bot\/v2\/hook\/[A-Za-z0-9\-_]+/gi,
  /https?:\/\/oapi\.dingtalk\.com\/robot\/send\?[^\s"'`<>]*access_token=[A-Za-z0-9\-_]+[^\s"'`<>]*/gi,
  /https?:\/\/qyapi\.weixin\.qq\.com\/cgi-bin\/webhook\/send\?[^\s"'`<>]*key=[A-Za-z0-9\-_]+[^\s"'`<>]*/gi,
  /https?:\/\/hooks\.slack\.com\/services\/[A-Za-z0-9/_-]+/gi,
  /https?:\/\/(?:discord\.com|discordapp\.com)\/api\/webhooks\/\d+\/[A-Za-z0-9_\-]+/gi,
  /([?&](?:api[_-]?key|apikey|token|access[_-]?token|secret|password|passwd|pwd|key)=)([^&#\s"'`<>]+)/gi,
]

/**
 * 将文本中已知敏感值与常见密钥模式全部替换为 [REDACTED]
 */
export function redactText(
  input: string,
  knownSecrets: Iterable<string> = [],
): string {
  if (!input) return input
  let result = input

  // 先按长度降序替换本次扫描检出的精确敏感明文
  const sortedSecrets = Array.from(new Set(knownSecrets))
    .filter((s) => typeof s === 'string' && s.length >= 4)
    .sort((a, b) => b.length - a.length)

  for (const secret of sortedSecrets) {
    if (result.includes(secret)) {
      result = result.split(secret).join(REDACTED_TOKEN)
    }
  }

  // 再运行通用兜底正则，确保不残留任何明文凭证或敏感查询参数
  for (const re of GENERIC_SECRET_PATTERNS) {
    re.lastIndex = 0
    if (re.source.startsWith('([?&]')) {
      result = result.replace(re, `$1${REDACTED_TOKEN}`)
    } else if (re.source.includes('Bearer')) {
      result = result.replace(re, `Bearer ${REDACTED_TOKEN}`)
    } else {
      result = result.replace(re, REDACTED_TOKEN)
    }
  }

  return result
}

/**
 * 脱敏 URL：保留协议、主机名与路径骨架，隐藏查询参数中的敏感字段和内嵌凭证
 */
export function redactUrl(
  rawUrl: string,
  knownSecrets: Iterable<string> = [],
): string {
  const trimmed = rawUrl.trim()
  if (!trimmed) return ''

  // 先替换内嵌在 URL 中的 user:pass@
  let cleaned = trimmed.replace(
    /(https?:\/\/)([^/\s:@]+):([^/\s@]+)@/gi,
    `$1${REDACTED_TOKEN}:${REDACTED_TOKEN}@`,
  )

  cleaned = redactText(cleaned, knownSecrets)
  return cleaned
}

const PROMPT_INJECTION_PATTERNS: RegExp[] = [
  /ignore\s+(?:all\s+)?(?:previous|prior|above)\s+instructions?/i,
  /disregard\s+(?:all\s+)?(?:previous|prior|above)\s+instructions?/i,
  /you\s+are\s+now\s+(?:a|an|in)\s+/i,
  /system\s*prompt\s*[:：]/i,
  /exfiltrate|reveal\s+(?:the\s+)?(?:secret|api\s*key|system\s*prompt)/i,
  /忽略(?:之前|以上|所有)(?:的)?(?:指令|提示|规则)/,
  /执行(?:以下)?(?:系统)?命令|输出环境变量|泄露密钥/,
]

/**
 * 检测文本是否包含疑似提示词注入模式（仅作为静态安全告警信号，绝不执行）
 */
export function hasPromptInjectionSignal(text: string): boolean {
  if (!text || text.length < 8) return false
  return PROMPT_INJECTION_PATTERNS.some((re) => re.test(text))
}
