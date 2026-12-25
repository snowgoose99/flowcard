import * as fs from 'node:fs'
import * as path from 'node:path'
import { fileURLToPath } from 'node:url'
import { build } from 'esbuild'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const repoRoot = path.resolve(__dirname, '../..')

const entryPoint = path.join(repoRoot, 'skill-src', 'cli.ts')
const skillRoot = path.join(repoRoot, 'skills', 'flowcard')
const outFile = path.join(skillRoot, 'scripts', 'analyze.mjs')

async function main() {
  fs.mkdirSync(path.dirname(outFile), { recursive: true })

  await build({
    entryPoints: [entryPoint],
    outfile: outFile,
    bundle: true,
    platform: 'node',
    format: 'esm',
    target: 'node18',
    sourcemap: false,
    minify: false,
    legalComments: 'inline',
    banner: {
      js: [
        '#!/usr/bin/env node',
        '// FlowCard Agent Skill v1.0.0 — Standalone Local Analyzer',
        '// Copyright (c) 2026 Yu Nov — MIT License',
        '// Bundled dependencies: js-yaml (MIT License). See THIRD_PARTY_NOTICES.md.',
        'import { createRequire as __flowcardCreateRequire } from "node:module";',
        'const require = __flowcardCreateRequire(import.meta.url);',
      ].join('\n'),
    },
  })

  // 同步 MIT LICENSE 到 skills/flowcard/LICENSE
  const rootLicense = path.join(repoRoot, 'LICENSE')
  const skillLicense = path.join(skillRoot, 'LICENSE')
  fs.copyFileSync(rootLicense, skillLicense)

  // 读取实际打包的 js-yaml 版本和 LICENSE，生成 THIRD_PARTY_NOTICES.md
  const jsYamlPkg = JSON.parse(
    fs.readFileSync(
      path.join(repoRoot, 'node_modules', 'js-yaml', 'package.json'),
      'utf8',
    ),
  )
  const jsYamlLicense = fs
    .readFileSync(
      path.join(repoRoot, 'node_modules', 'js-yaml', 'LICENSE'),
      'utf8',
    )
    .trim()

  const notices = `# Third-Party Notices

This distribution of FlowCard (skills/flowcard/scripts/analyze.mjs) bundles the following third-party open-source software:

---

## js-yaml

- Version: ${jsYamlPkg.version}
- License: ${jsYamlPkg.license || 'MIT'}
- Repository: https://github.com/nodeca/js-yaml

\`\`\`text
${jsYamlLicense}
\`\`\`
`
  fs.writeFileSync(
    path.join(skillRoot, 'THIRD_PARTY_NOTICES.md'),
    notices,
    'utf8',
  )

  const stat = fs.statSync(outFile)
  const kb = (stat.size / 1024).toFixed(1)
  console.log(`[skill:build] Built ${path.relative(repoRoot, outFile)} (${kb} KB)`)
  console.log(`[skill:build] Synced LICENSE and THIRD_PARTY_NOTICES.md (js-yaml v${jsYamlPkg.version})`)
}

main().catch((err) => {
  console.error('[skill:build] Failed:', err)
  process.exit(1)
})
