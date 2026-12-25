import * as crypto from 'node:crypto'
import * as fs from 'node:fs'
import * as path from 'node:path'
import { fileURLToPath } from 'node:url'
import * as zlib from 'node:zlib'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const repoRoot = path.resolve(__dirname, '../..')

const SKILL_VERSION = '1.0.0'
const MAX_ZIP_BYTES = 50 * 1024 * 1024
const RECOMMENDED_ZIP_BYTES = 5 * 1024 * 1024

const skillDir = path.join(repoRoot, 'skills', 'flowcard')
const releaseDir = path.join(repoRoot, 'release')
const zipPath = path.join(releaseDir, `flowcard-${SKILL_VERSION}.zip`)

const FORBIDDEN_PATTERNS = [
  /(^|\/)node_modules(\/|$)/i,
  /(^|\/)\.git(\/|$)/i,
  /(^|\/)\.env(\.|$)/i,
  /(^|\/)\.DS_Store$/i,
  /(^|\/)Thumbs\.db$/i,
]

// 纯 Node.js 标准 ZIP 生成器（跨 Windows/macOS/Linux，使用 POSIX "/" 路径分隔符，确保 SKILL.md 位于根目录）
function crc32(buf) {
  let crc = 0xffffffff
  for (let i = 0; i < buf.length; i++) {
    crc ^= buf[i]
    for (let j = 0; j < 8; j++) {
      crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0)
    }
  }
  return (crc ^ 0xffffffff) >>> 0
}

// 固定确定性 ZIP 时间戳（2026-01-01 00:00:00 UTC），确保相同内容重复打包得到完全一致的 SHA-256
const FIXED_DOS_TIME = 0 // 00:00:00
const FIXED_DOS_DATE = ((2026 - 1980) << 9) | (1 << 5) | 1 // 2026-01-01

function collectFiles(dir, baseDir, out = []) {
  const entries = fs.readdirSync(dir, { withFileTypes: true })
  // 使用与系统 locale 无关的码点排序，确保跨 OS 顺序一致
  entries.sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0))

  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name)
    const relPosix = path.relative(baseDir, fullPath).split(path.sep).join('/')
    if (FORBIDDEN_PATTERNS.some((re) => re.test(relPosix))) {
      throw new Error(`Forbidden file detected inside skill directory: ${relPosix}`)
    }
    if (entry.isDirectory()) {
      collectFiles(fullPath, baseDir, out)
    } else if (entry.isFile()) {
      out.push({ fullPath, relPosix })
    }
  }
  out.sort((a, b) => (a.relPosix < b.relPosix ? -1 : a.relPosix > b.relPosix ? 1 : 0))
  return out
}

function createZipBuffer(files) {
  const localParts = []
  const centralParts = []
  let offset = 0

  for (const file of files) {
    const rawData = fs.readFileSync(file.fullPath)
    const compressedData = zlib.deflateRawSync(rawData, { level: 9 })
    const useStore = compressedData.length >= rawData.length
    const body = useStore ? rawData : compressedData
    const method = useStore ? 0 : 8
    const crc = crc32(rawData)
    const nameBuf = Buffer.from(file.relPosix, 'utf8')
    const dosTime = FIXED_DOS_TIME
    const dosDate = FIXED_DOS_DATE

    // Local file header (30 bytes + filename)
    const localHeader = Buffer.alloc(30)
    localHeader.writeUInt32LE(0x04034b50, 0)
    localHeader.writeUInt16LE(20, 4) // version needed
    localHeader.writeUInt16LE(0x0800, 6) // UTF-8 flag
    localHeader.writeUInt16LE(method, 8)
    localHeader.writeUInt16LE(dosTime, 10)
    localHeader.writeUInt16LE(dosDate, 12)
    localHeader.writeUInt32LE(crc, 14)
    localHeader.writeUInt32LE(body.length, 18)
    localHeader.writeUInt32LE(rawData.length, 22)
    localHeader.writeUInt16LE(nameBuf.length, 26)
    localHeader.writeUInt16LE(0, 28)

    localParts.push(localHeader, nameBuf, body)

    // Central directory header (46 bytes + filename)
    const centralHeader = Buffer.alloc(46)
    centralHeader.writeUInt32LE(0x02014b50, 0)
    centralHeader.writeUInt16LE(20, 4) // version made by
    centralHeader.writeUInt16LE(20, 6) // version needed
    centralHeader.writeUInt16LE(0x0800, 8) // UTF-8 flag
    centralHeader.writeUInt16LE(method, 10)
    centralHeader.writeUInt16LE(dosTime, 12)
    centralHeader.writeUInt16LE(dosDate, 14)
    centralHeader.writeUInt32LE(crc, 16)
    centralHeader.writeUInt32LE(body.length, 20)
    centralHeader.writeUInt32LE(rawData.length, 24)
    centralHeader.writeUInt16LE(nameBuf.length, 28)
    centralHeader.writeUInt16LE(0, 30) // extra len
    centralHeader.writeUInt16LE(0, 32) // comment len
    centralHeader.writeUInt16LE(0, 34) // disk number
    centralHeader.writeUInt16LE(0, 36) // internal attrs
    centralHeader.writeUInt32LE(0, 38) // external attrs
    centralHeader.writeUInt32LE(offset, 42)

    centralParts.push(centralHeader, nameBuf)
    offset += localHeader.length + nameBuf.length + body.length
  }

  const centralDir = Buffer.concat(centralParts)
  const eocd = Buffer.alloc(22)
  eocd.writeUInt32LE(0x06054b50, 0)
  eocd.writeUInt16LE(0, 4)
  eocd.writeUInt16LE(0, 6)
  eocd.writeUInt16LE(files.length, 8)
  eocd.writeUInt16LE(files.length, 10)
  eocd.writeUInt32LE(centralDir.length, 12)
  eocd.writeUInt32LE(offset, 16)
  eocd.writeUInt16LE(0, 20)

  return Buffer.concat([...localParts, centralDir, eocd])
}

function main() {
  if (!fs.existsSync(path.join(skillDir, 'SKILL.md'))) {
    throw new Error('skills/flowcard/SKILL.md not found.')
  }
  if (!fs.existsSync(path.join(skillDir, 'scripts', 'analyze.mjs'))) {
    throw new Error('skills/flowcard/scripts/analyze.mjs not found. Run npm run skill:build first.')
  }

  const files = collectFiles(skillDir, skillDir)
  if (!files.some((f) => f.relPosix === 'SKILL.md')) {
    throw new Error('SKILL.md must be located directly at the ZIP root.')
  }

  fs.mkdirSync(releaseDir, { recursive: true })
  const zipBuf = createZipBuffer(files)
  if (zipBuf.length > MAX_ZIP_BYTES) {
    throw new Error(`ZIP size (${zipBuf.length} bytes) exceeds 50 MB limit.`)
  }

  fs.writeFileSync(zipPath, zipBuf)

  const sha256 = crypto.createHash('sha256').update(zipBuf).digest('hex')
  const shaPath = `${zipPath}.sha256`
  fs.writeFileSync(shaPath, `${sha256}  ${path.basename(zipPath)}\n`, 'utf8')

  const kb = (zipBuf.length / 1024).toFixed(2)
  console.log(`[skill:package] Created ${path.relative(repoRoot, zipPath)} (${kb} KB, ${files.length} files)`)
  if (zipBuf.length > RECOMMENDED_ZIP_BYTES) {
    console.warn('[skill:package] Warning: ZIP exceeds recommended 5 MB size.')
  }
  console.log(`[skill:package] SHA-256: ${sha256}`)
  console.log(`[skill:package] Root entries check: SKILL.md is directly at ZIP root.`)
}

try {
  main()
} catch (err) {
  console.error('[skill:package] Failed:', err instanceof Error ? err.message : err)
  process.exit(1)
}
