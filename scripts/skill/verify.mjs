import { spawnSync } from 'node:child_process'
import * as path from 'node:path'
import { fileURLToPath } from 'node:url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const repoRoot = path.resolve(__dirname, '../..')

const steps = [
  ['build', path.join(__dirname, 'build.mjs')],
  ['package', path.join(__dirname, 'package.mjs')],
  ['test', path.join(__dirname, 'test.mjs')],
]

for (const [label, script] of steps) {
  console.log(`\n=== [skill:verify] Step: ${label} ===`)
  const res = spawnSync(process.execPath, [script], {
    cwd: repoRoot,
    stdio: 'inherit',
  })
  if (res.status !== 0) {
    console.error(`[skill:verify] Step "${label}" failed with exit code ${res.status}`)
    process.exit(res.status ?? 1)
  }
}

console.log('\n=== [skill:verify] All build, package, and validation checks PASSED ===')
