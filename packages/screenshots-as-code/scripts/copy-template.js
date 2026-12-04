// Copies the template project that `sac init` replicates into `dist`, depending on this version of screenshots-as-code.
import { cpSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import path from 'node:path'

const from = path.resolve('../../template')
const to = path.resolve('dist/template')
const skipped = new Set(['node_modules', 'out'])

rmSync(to, { recursive: true, force: true })
cpSync(from, to, { recursive: true, filter: (source) => !skipped.has(path.basename(source)) })

const { version } = JSON.parse(readFileSync('package.json', 'utf8'))
const manifest = path.join(to, 'package.json')
writeFileSync(manifest, readFileSync(manifest, 'utf8').replace('"workspace:*"', JSON.stringify(`^${version}`)))
