import * as fs from 'node:fs'
import * as path from 'node:path'
import { analyzeWorkflowContent } from './analyzer'
import {
  generateHandoverMarkdown,
  generateOverviewMarkdown,
  generateSecurityReportMarkdown,
} from './reporters'
import {
  assertFileSizeWithinLimit,
  redactText,
  resolveSafeOutputDir,
  resolveSafeOutputFile,
  resolveUniqueDefaultOutputDir,
} from './safety'
import { SkillLanguage } from './types'

const VERSION = '1.0.0'

const ALL_REPORT_FILENAMES = [
  'overview.md',
  'architecture.mmd',
  'security-report.md',
  'handover.md',
  'analysis.json',
] as const

type OutputFormat = 'all' | 'json' | 'markdown' | 'mermaid' | 'security'

interface CliOptions {
  inputFile: string | null
  lang: SkillLanguage
  format: OutputFormat
  outputDir: string | null
  overwrite: boolean
  help: boolean
  version: boolean
}

function printHelp(): void {
  const helpText = `FlowCard CLI v${VERSION} — Local Dify & n8n Workflow Analyzer

Usage:
  node scripts/analyze.mjs <workflow-file> [options]

Options:
  --lang <en|zh-CN>        Output language (default: en)
  --format <mode>          Output format: all | json | markdown | mermaid | security (default: all)
  --output, -o <dir>       Write reports into a specific directory (default: reports/<workflow>-<timestamp>/)
  --overwrite              Allow overwriting existing files of the same format in --output directory (never deletes or mixes other report formats)
  --version, -v            Show version information
  --help, -h               Show this help message

Examples:
  node scripts/analyze.mjs workflow.yml
  node scripts/analyze.mjs workflow.json --lang en
  node scripts/analyze.mjs workflow.yml --lang zh-CN
  node scripts/analyze.mjs workflow.yml --format json
  node scripts/analyze.mjs workflow.yml --output ./my-report
  node scripts/analyze.mjs workflow.yml --output ./my-report --overwrite

Exit Codes:
  0  Success
  1  Invalid CLI arguments or missing file
  2  File read/write error, safety limit exceeded, or existing report conflict
  3  Unsupported format or workflow parsing error

Security:
  - Runs 100% locally with zero network requests.
  - Never executes embedded workflow code, expressions, or prompts.
  - All generated outputs are sanitized with [REDACTED].
  - Existing reports are protected unless --overwrite is explicitly passed.
`
  process.stdout.write(helpText)
}

function parseArgs(argv: string[]): CliOptions {
  const opts: CliOptions = {
    inputFile: null,
    lang: 'en',
    format: 'all',
    outputDir: null,
    overwrite: false,
    help: false,
    version: false,
  }

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i]
    if (arg === '--help' || arg === '-h') {
      opts.help = true
    } else if (arg === '--version' || arg === '-v') {
      opts.version = true
    } else if (arg === '--overwrite') {
      opts.overwrite = true
    } else if (arg === '--lang') {
      const next = argv[++i]
      if (next !== 'en' && next !== 'zh-CN') {
        throw new Error(
          `Invalid --lang value "${next ?? ''}". Supported values: en, zh-CN.`,
        )
      }
      opts.lang = next
    } else if (arg.startsWith('--lang=')) {
      const val = arg.slice('--lang='.length)
      if (val !== 'en' && val !== 'zh-CN') {
        throw new Error(
          `Invalid --lang value "${val}". Supported values: en, zh-CN.`,
        )
      }
      opts.lang = val
    } else if (arg === '--format') {
      const next = argv[++i] as OutputFormat | undefined
      if (
        next !== 'all' &&
        next !== 'json' &&
        next !== 'markdown' &&
        next !== 'mermaid' &&
        next !== 'security'
      ) {
        throw new Error(
          `Invalid --format value "${next ?? ''}". Supported values: all, json, markdown, mermaid, security.`,
        )
      }
      opts.format = next
    } else if (arg.startsWith('--format=')) {
      const val = arg.slice('--format='.length) as OutputFormat
      if (
        val !== 'all' &&
        val !== 'json' &&
        val !== 'markdown' &&
        val !== 'mermaid' &&
        val !== 'security'
      ) {
        throw new Error(
          `Invalid --format value "${val}". Supported values: all, json, markdown, mermaid, security.`,
        )
      }
      opts.format = val
    } else if (arg === '--output' || arg === '-o') {
      const next = argv[++i]
      if (!next) {
        throw new Error('Missing directory path after --output.')
      }
      opts.outputDir = next
    } else if (arg.startsWith('--output=')) {
      const val = arg.slice('--output='.length)
      if (!val) {
        throw new Error('Missing directory path after --output=.')
      }
      opts.outputDir = val
    } else if (arg.startsWith('-')) {
      throw new Error(`Unknown option: ${arg}. Run with --help for usage.`)
    } else if (!opts.inputFile) {
      opts.inputFile = arg
    } else {
      throw new Error(
        `Unexpected extra positional argument: ${arg}. Only one workflow file can be analyzed at a time.`,
      )
    }
  }

  return opts
}

function main(): number {
  let opts: CliOptions
  try {
    opts = parseArgs(process.argv.slice(2))
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err)
    process.stderr.write(`Error: ${redactText(msg)}\n`)
    return 1
  }

  if (opts.help) {
    printHelp()
    return 0
  }

  if (opts.version) {
    process.stdout.write(`flowcard ${VERSION}\n`)
    return 0
  }

  if (!opts.inputFile) {
    process.stderr.write(
      'Error: Missing input workflow file. Run with --help for usage.\n',
    )
    return 1
  }

  const resolvedInput = path.resolve(process.cwd(), opts.inputFile)
  if (!fs.existsSync(resolvedInput)) {
    process.stderr.write(`Error: Input file not found: ${opts.inputFile}\n`)
    return 1
  }

  let rawContent: string
  try {
    const stat = fs.statSync(resolvedInput)
    if (!stat.isFile()) {
      process.stderr.write(`Error: Input path is not a file: ${opts.inputFile}\n`)
      return 1
    }
    assertFileSizeWithinLimit(stat.size)
    rawContent = fs.readFileSync(resolvedInput, 'utf8')
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err)
    process.stderr.write(`Error: ${redactText(msg)}\n`)
    return 2
  }

  let report
  try {
    report = analyzeWorkflowContent(
      path.basename(resolvedInput),
      rawContent,
      opts.lang,
    )
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err)
    process.stderr.write(`Error: ${redactText(msg)}\n`)
    return 3
  }

  const overviewMd = generateOverviewMarkdown(report)
  const securityMd = generateSecurityReportMarkdown(report)
  const handoverMd = generateHandoverMarkdown(report)
  const mermaidText = report.mermaid
  const jsonText = `${JSON.stringify(report, null, 2)}\n`

  // 单格式且未显式指定 --output 时，直接输出脱敏内容到 stdout，方便 Agent 或管道调用
  if (opts.format !== 'all' && !opts.outputDir) {
    if (opts.format === 'json') {
      process.stdout.write(jsonText)
    } else if (opts.format === 'mermaid') {
      process.stdout.write(mermaidText)
    } else if (opts.format === 'security') {
      process.stdout.write(securityMd)
    } else if (opts.format === 'markdown') {
      process.stdout.write(handoverMd)
    }
    return 0
  }

  let safeOutputDir: string
  try {
    safeOutputDir = opts.outputDir
      ? resolveSafeOutputDir(opts.outputDir, resolvedInput)
      : resolveUniqueDefaultOutputDir(report.workflow.name, resolvedInput)
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err)
    process.stderr.write(`Error: ${redactText(msg)}\n`)
    return 2
  }

  const filesToWrite: Array<{ name: string; content: string }> = []
  if (opts.format === 'all') {
    filesToWrite.push(
      { name: 'overview.md', content: overviewMd },
      { name: 'architecture.mmd', content: mermaidText },
      { name: 'security-report.md', content: securityMd },
      { name: 'handover.md', content: handoverMd },
      { name: 'analysis.json', content: jsonText },
    )
  } else if (opts.format === 'json') {
    filesToWrite.push({ name: 'analysis.json', content: jsonText })
  } else if (opts.format === 'mermaid') {
    filesToWrite.push({ name: 'architecture.mmd', content: mermaidText })
  } else if (opts.format === 'security') {
    filesToWrite.push({ name: 'security-report.md', content: securityMd })
  } else if (opts.format === 'markdown') {
    filesToWrite.push(
      { name: 'overview.md', content: overviewMd },
      { name: 'handover.md', content: handoverMd },
    )
  }

  // 写入前预检所有目标路径与冲突（避免生成一半的报告或混杂不同工作流的历史报告）
  const plannedWrites: Array<{ name: string; targetPath: string; content: string }> = []
  try {
    for (const file of filesToWrite) {
      const targetPath = resolveSafeOutputFile(
        safeOutputDir,
        file.name,
        resolvedInput,
      )
      plannedWrites.push({ name: file.name, targetPath, content: file.content })
    }

    if (fs.existsSync(safeOutputDir)) {
      const plannedNameSet = new Set(plannedWrites.map((p) => p.name))

      // 1. 单格式输出防混杂检查：即使传入 --overwrite，如果目录中存在其他格式的历史报告，
      //    也必须拒绝执行且绝不自动删除其他历史报告，防止不同工作流的报告混杂。
      if (opts.format !== 'all') {
        const otherFormatFiles: string[] = []
        for (const fileName of ALL_REPORT_FILENAMES) {
          if (plannedNameSet.has(fileName)) continue
          if (fs.existsSync(path.resolve(safeOutputDir, fileName))) {
            otherFormatFiles.push(fileName)
          }
        }
        if (otherFormatFiles.length > 0) {
          throw new Error(
            `Refusing to write --format ${opts.format} into "${safeOutputDir}" because reports of other formats already exist (${otherFormatFiles.join(', ')}). FlowCard will not delete other reports or mix outputs across workflows. Please specify a new --output directory or omit --output.`,
          )
        }
      }

      // 2. 同目标文件覆盖保护：未显式传入 --overwrite 时，拒绝覆盖任何已存在的目标文件。
      if (!opts.overwrite) {
        const existingTargets: string[] = []
        for (const item of plannedWrites) {
          if (fs.existsSync(item.targetPath)) {
            existingTargets.push(item.name)
          }
        }
        if (existingTargets.length > 0) {
          throw new Error(
            `Refusing to overwrite existing report file(s) in "${safeOutputDir}" (${existingTargets.join(', ')}). Choose a new --output directory, omit --output to auto-create a unique folder, or pass --overwrite explicitly.`,
          )
        }
      }
    }

    fs.mkdirSync(safeOutputDir, { recursive: true })
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err)
    process.stderr.write(`Error: ${redactText(msg)}\n`)
    return 2
  }

  const writtenPaths: string[] = []
  try {
    for (const item of plannedWrites) {
      fs.writeFileSync(item.targetPath, item.content, 'utf8')
      writtenPaths.push(item.targetPath)
    }
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err)
    process.stderr.write(`Error: ${redactText(msg)}\n`)
    return 2
  }

  const summary = {
    status: 'ok',
    workflow: report.workflow.name,
    platform: report.workflow.platform,
    nodes: report.workflow.nodeCount,
    edges: report.workflow.edgeCount,
    securityFindings: report.security.countsBySeverity,
    outputDir: safeOutputDir,
    files: writtenPaths.map((p) => path.basename(p)),
  }
  process.stdout.write(`${JSON.stringify(summary, null, 2)}\n`)
  return 0
}

process.exitCode = main()
