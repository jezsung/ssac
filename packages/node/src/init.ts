import { cpSync, existsSync, readFileSync, readdirSync, renameSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

/** The template project: beside the built CLI in `screenshots-as-code/dist`, or at the repository's root when run from source. */
const template = ['./template', '../../../template']
  .map((candidate) => fileURLToPath(new URL(candidate, import.meta.url)))
  .find((candidate) => existsSync(path.join(candidate, 'package.json')))

const skipped = new Set(['node_modules', 'out'])

/** Copies the template project into `root`, which must be empty or not exist, and names the package after it. */
export function initProject(root: string): string {
  root = path.resolve(root)
  if (!template) {
    throw new Error("SaC's template project is missing. Reinstall screenshots-as-code.")
  }
  if (existsSync(root) && readdirSync(root).some((name) => name !== '.git')) {
    throw new Error(`${root} isn't empty. Pass a new folder: sac init <folder>`)
  }
  cpSync(template, root, { recursive: true, filter: (source) => !skipped.has(path.basename(source)) })
  // npm leaves `.gitignore` out of a published package, so the template has it under another name.
  renameSync(path.join(root, '_gitignore'), path.join(root, '.gitignore'))

  const manifest = path.join(root, 'package.json')
  const name = path
    .basename(root)
    .toLowerCase()
    .replace(/[^a-z0-9-~.]+/g, '-')
  writeFileSync(manifest, readFileSync(manifest, 'utf8').replace('"sac-template"', JSON.stringify(name)))
  return root
}
