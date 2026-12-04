import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { loadConfigFromFile } from 'vite'

import {
  ARTWORKS_DIR,
  type Config,
  type Manifest,
  type Messages,
  type TopEntry,
  buildManifest,
  parseMessages,
  resolveGroups,
} from 'sac-core'

const CONFIG_FILES = ['ts', 'mts', 'js', 'mjs'].map((extension) => `sac.config.${extension}`)

export const CAPTURES_DIR = 'captures'

export const MESSAGES_DIR = 'messages'

export interface Project {
  root: string
  configFile: string
  config: Config
  manifest: Manifest
  /** Files that change the manifest when edited. */
  dependencies: string[]
}

const posix = (file: string) => file.split(path.sep).join('/')

async function load<T>(file: string, root: string, what: string): Promise<{ value: T; dependencies: string[] }> {
  const loaded = await loadConfigFromFile({ command: 'serve', mode: 'development' }, file, root, 'silent')
  if (!loaded || typeof loaded.config !== 'object') {
    throw new Error(`${path.relative(root, file)} must default-export ${what}.`)
  }
  return {
    value: loaded.config as T,
    dependencies: [file, ...loaded.dependencies.map((dependency) => path.resolve(root, dependency))],
  }
}

function walk(directory: string, visit: (directory: string, files: string[]) => void, skip: (name: string) => boolean) {
  const entries = readdirSync(directory, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))
  visit(
    directory,
    entries.filter((entry) => entry.isFile()).map((entry) => entry.name),
  )
  for (const entry of entries) {
    if (entry.isDirectory() && !skip(entry.name)) {
      walk(path.join(directory, entry.name), visit, skip)
    }
  }
}

export function findConfigFile(root: string): string {
  const file = CONFIG_FILES.map((name) => path.join(root, name)).find((candidate) => existsSync(candidate))
  if (!file) {
    throw new Error(`No sac.config.ts in ${root}. Pass the folder that has one: sac studio <folder>`)
  }
  return file
}

export interface LoadOptions {
  /** Export to fastlane's folders, below the config's `fastlane` folder, instead of the config's `path`. */
  fastlane?: boolean
}

export async function loadProject(root: string, options: LoadOptions = {}): Promise<Project> {
  root = path.resolve(root)
  const configFile = findConfigFile(root)
  const config = await load<Config>(configFile, root, 'defineConfig({ ... })')
  const dependencies = [...config.dependencies]

  const artworksRoot = path.join(root, ARTWORKS_DIR)
  const entries: TopEntry[] = !existsSync(artworksRoot)
    ? []
    : readdirSync(artworksRoot, { withFileTypes: true })
        .sort((a, b) => a.name.localeCompare(b.name))
        .flatMap((entry): TopEntry[] => {
          if (entry.isDirectory()) {
            const files = readdirSync(path.join(artworksRoot, entry.name), { withFileTypes: true })
              .filter((file) => file.isFile())
              .map((file) => file.name)
            return [{ name: entry.name, files }]
          }
          return entry.isFile() ? [{ name: entry.name }] : []
        })
  const { groups, warnings } = resolveGroups(config.value, entries)

  const captures: string[] = []
  const capturesRoot = path.join(root, CAPTURES_DIR)
  if (existsSync(capturesRoot)) {
    walk(
      capturesRoot,
      (directory, files) => {
        for (const file of files) {
          if (!file.startsWith('.')) {
            captures.push(posix(path.relative(capturesRoot, path.join(directory, file))))
          }
        }
      },
      (name) => name.startsWith('.'),
    )
  }

  const messages: Record<string, Messages> = {}
  const messagesRoot = path.join(root, MESSAGES_DIR)
  if (existsSync(messagesRoot)) {
    for (const entry of readdirSync(messagesRoot, { withFileTypes: true })) {
      if (entry.isFile() && entry.name.endsWith('.json')) {
        const file = path.join(messagesRoot, entry.name)
        messages[entry.name.slice(0, -'.json'.length)] = parseMessages(
          `${MESSAGES_DIR}/${entry.name}`,
          readFileSync(file, 'utf8'),
        )
        dependencies.push(file)
      }
    }
  }

  return {
    root,
    configFile,
    config: config.value,
    manifest: buildManifest(config.value, groups, captures, warnings, options, messages),
    dependencies: [...new Set(dependencies)],
  }
}

/** Narrows `locale` to the config's locales, and `messages` to the first locale's. */
export function writeEnvTypes(project: Project): void {
  const file = path.join(project.root, 'sac-env.d.ts')
  const union = (values: string[]) =>
    [...new Set(values)]
      .sort()
      .map((value) => JSON.stringify(value))
      .join(' | ')
  const locales = union(project.manifest.locales)
  const shape = (messages: Messages, indent: string): string => {
    const entries = Object.entries(messages).map(
      ([key, value]) =>
        `${indent}  ${JSON.stringify(key)}: ${typeof value === 'string' ? 'string' : shape(value, `${indent}  `)}`,
    )
    return entries.length === 0 ? '{}' : `{\n${entries.join('\n')}\n${indent}}`
  }
  const messages = shape(project.manifest.messages[project.manifest.locales[0]!] ?? {}, '    ')
  const content = `// Generated by SaC. Do not edit.
import 'screenshots-as-code'

declare module 'screenshots-as-code' {
  interface Register {
    locale: ${locales}
    messages: ${messages}
  }
}
`
  if (!existsSync(file) || readFileSync(file, 'utf8') !== content) {
    writeFileSync(file, content)
  }
}
