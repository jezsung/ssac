import { checkCaptures } from './captures'
import { ARTWORKS_DIR, type Config } from './config'
import { type ArtworkFormat, type SlotId, isNamed, isSlotId, resolveSlot, slotNames } from './format'
import { directionOf, storeLocaleOf } from './locale'
import { type Messages, checkMessages } from './messages'
import { exportPath } from './paths'

export interface ManifestCell {
  name: string
  /** The component's file, relative to the root. */
  file: string
  /** Where the image is exported, relative to the root. */
  output: string
}

/** One row in the studio: a group's files in one format and one locale, or a single asset. */
export interface ManifestArtwork {
  id: string
  group: string
  locale: string
  storeLocale: string
  direction: 'ltr' | 'rtl'
  format: ArtworkFormat
  /** The artwork's folder below `captures/<locale>/`, or `''` for a single-image file. */
  captureDir: string
  /** Rendered once per screenshot, clipped to it. Relative to the root. */
  background?: string
  /** Rendered once across the whole row, behind the backgrounds. Relative to the root. */
  panorama?: string
  cells: ManifestCell[]
}

export interface Manifest {
  locales: string[]
  styles: string[]
  /** Every file below `captures/`, relative to it. */
  captures: string[]
  /** Each locale's `messages/<locale>.json`. Empty when the project has none. */
  messages: Record<string, Messages>
  artworks: ManifestArtwork[]
  /** Folders and files that look like artwork but aren't named after a slot or an alias. */
  warnings: string[]
}

/** A folder or file at the top of the project. */
export interface TopEntry {
  name: string
  /** The folder's files. Undefined for a file. */
  files?: string[]
}

export interface GroupSource {
  /** The folder's or file's name, without its extension. */
  name: string
  /** Where the group's files are, relative to the root: the folder, or `''` for a file at the top. */
  directory: string
  formats: ArtworkFormat[]
  /** The file names of the group's components. */
  files: string[]
  /** The folder's `_background.tsx`, or the shared `artworks/_background.tsx`. Relative to the root. */
  background?: string
  /** The folder's `_panorama.tsx`, or the shared `artworks/_panorama.tsx`. Relative to the root. */
  panorama?: string
}

const IMAGE_FILE = /^(?:(\d+)[-_])?(.+)\.[jt]sx$/

export function parseImageFile(file: string): { order: number | null; name: string } | null {
  const match = IMAGE_FILE.exec(file)
  if (!match || file.startsWith('_')) {
    return null
  }
  return { order: match[1] === undefined ? null : Number(match[1]), name: match[2]! }
}

export function sortImageFiles(files: string[]): { file: string; name: string }[] {
  return files
    .flatMap((file) => {
      const parsed = parseImageFile(file)
      return parsed ? [{ file, ...parsed }] : []
    })
    .sort((a, b) => {
      if (a.order !== null && b.order !== null) {
        return a.order - b.order || a.name.localeCompare(b.name)
      }
      if (a.order !== null || b.order !== null) {
        return a.order !== null ? -1 : 1
      }
      return a.name.localeCompare(b.name)
    })
    .map(({ file, name }) => ({ file, name }))
}

const join = (...parts: string[]) => parts.filter((part) => part !== '' && part !== '.').join('/')

const COMPONENT_FILE = /\.[jt]sx$/

function distance(a: string, b: string): number {
  const row = Array.from({ length: b.length + 1 }, (_, index) => index)
  for (let i = 1; i <= a.length; i++) {
    let previous = row[0]!
    row[0] = i
    for (let j = 1; j <= b.length; j++) {
      const current = row[j]!
      row[j] = Math.min(row[j]! + 1, row[j - 1]! + 1, previous + (a[i - 1] === b[j - 1] ? 0 : 1))
      previous = current
    }
  }
  return row[b.length]!
}

function closest(name: string, candidates: string[]): string | undefined {
  const lower = name.toLowerCase()
  const suffix = candidates.find((candidate) => candidate.toLowerCase().endsWith(`-${lower}`))
  if (suffix) {
    return suffix
  }
  let best: { candidate: string; score: number } | undefined
  for (const candidate of candidates) {
    const score = distance(lower, candidate.toLowerCase())
    if (!best || score < best.score) {
      best = { candidate, score }
    }
  }
  return best && best.score <= Math.max(3, Math.floor(name.length / 4)) ? best.candidate : undefined
}

/** The formats a name renders in: a slot's, or an alias's slots'. Undefined when it is neither. */
function formatsOf(name: string, config: Config): ArtworkFormat[] | undefined {
  const sizeOf = (id: SlotId) => config.sizes?.[id.replace(/-Landscape$/, '') as keyof typeof config.sizes]
  if (isSlotId(name)) {
    return [resolveSlot(name, sizeOf(name))]
  }
  const alias = config.aliases?.[name]
  if (alias === undefined) {
    return undefined
  }
  if (alias.length === 0) {
    throw new Error(`The alias ${name} needs at least one slot.`)
  }
  return alias.map((id) => {
    if (!isSlotId(id)) {
      const suggestion = closest(id, slotNames)
      throw new Error(
        `The alias ${name} lists ${id}, which isn't a slot.${suggestion ? ` Did you mean ${suggestion}?` : ''}`,
      )
    }
    return resolveSlot(id, sizeOf(id))
  })
}

/** Turns the folders and files in `artworks/` into groups, by their names. */
export function resolveGroups(config: Config, entries: TopEntry[]): { groups: GroupSource[]; warnings: string[] } {
  for (const alias of Object.keys(config.aliases ?? {})) {
    if (isSlotId(alias)) {
      throw new Error(`The alias ${alias} has the name of a slot. Name it something else, such as Phone or Tablet.`)
    }
  }
  const known = [...slotNames, ...Object.keys(config.aliases ?? {})]
  const groups: GroupSource[] = []
  const warnings: string[] = []
  const layer = (files: string[], kind: 'background' | 'panorama') =>
    files.find((file) => file === `_${kind}.tsx` || file === `_${kind}.jsx`)
  const shared = entries.filter((entry) => entry.files === undefined).map((entry) => entry.name)
  const sharedBackground = layer(shared, 'background')
  const sharedPanorama = layer(shared, 'panorama')

  for (const entry of entries) {
    if (entry.name.startsWith('_') || entry.name.startsWith('.')) {
      continue
    }
    const folder = entry.files !== undefined
    if (!folder && !COMPONENT_FILE.test(entry.name)) {
      continue
    }
    const name = folder ? entry.name : entry.name.replace(COMPONENT_FILE, '')
    const formats = formatsOf(name, config)
    if (!formats) {
      const suggestion = closest(name, known)
      warnings.push(
        `${ARTWORKS_DIR}/${entry.name} isn't named after a slot or an alias, so it isn't rendered.` +
          (suggestion ? ` Did you mean ${suggestion}?` : ' Move components out of it, or start their name with _.'),
      )
      continue
    }

    const single = formats.filter((format) => format.kind === 'asset' && !isNamed(format))
    if (single.length > 0 && single.length < formats.length) {
      throw new Error(`${name} mixes slots that take one image with slots that take several.`)
    }
    if (folder && single.length > 0) {
      throw new Error(`${single[0]!.id} is one image per locale. Make it a file, ${name}.tsx, instead of a folder.`)
    }
    if (!folder && single.length === 0) {
      throw new Error(`${name} takes several images. Make it a folder, ${name}/, with one file per image.`)
    }
    if (formats.some((format) => format.kind === 'screenshot') && formats.some((format) => format.kind === 'asset')) {
      throw new Error(`${name} mixes screenshot slots with asset slots.`)
    }

    if (!folder) {
      groups.push({ name, directory: ARTWORKS_DIR, formats, files: [entry.name] })
      continue
    }
    const directory = join(ARTWORKS_DIR, entry.name)
    const own = (kind: 'background' | 'panorama') => {
      const file = layer(entry.files!, kind)
      return file && join(directory, file)
    }
    const screenshots = formats[0]!.kind === 'screenshot'
    if (!screenshots && own('panorama')) {
      warnings.push(`${directory}/_panorama.tsx isn't rendered: only screenshot rows have a panorama.`)
    }
    groups.push({
      name,
      directory,
      formats,
      files: entry.files!,
      background:
        own('background') ?? (screenshots && sharedBackground ? join(ARTWORKS_DIR, sharedBackground) : undefined),
      panorama: screenshots
        ? (own('panorama') ?? (sharedPanorama ? join(ARTWORKS_DIR, sharedPanorama) : undefined))
        : undefined,
    })
  }
  return { groups, warnings }
}

export function buildManifest(
  config: Config,
  groups: GroupSource[],
  captures: string[] = [],
  warnings: string[] = [],
  options: { fastlane?: boolean } = {},
  messages: Record<string, Messages> = {},
): Manifest {
  if (!config.locales?.length) {
    throw new Error('The config needs at least one locale in "locales".')
  }
  const artworks: ManifestArtwork[] = []
  const outputs = new Map<string, string>()

  for (const locale of config.locales) {
    for (const group of groups) {
      const images = sortImageFiles(group.files)
      const ids = new Set<string>()
      for (const format of group.formats) {
        if (ids.has(format.id)) {
          throw new Error(`${group.name} lists the slot ${format.id} twice.`)
        }
        ids.add(format.id)
        const key = group.name === format.id ? `${group.name}/${locale}` : `${group.name}/${format.id}/${locale}`
        const storeLocale = storeLocaleOf(locale, format.store, config.storeLocales)
        const base = {
          group: group.name,
          locale,
          storeLocale,
          direction: directionOf(locale),
          format,
          captureDir: group.directory === ARTWORKS_DIR ? '' : group.name,
          background: group.background,
          panorama: group.panorama,
        }
        const cell = (image: { file: string; name: string }, index: number): ManifestCell => {
          const output = exportPath(
            config,
            format,
            {
              store: format.store,
              slot: format.id,
              kind: format.kind,
              named: isNamed(format),
              group: group.name,
              locale,
              storeLocale,
              index,
              number: String(index + 1).padStart(2, '0'),
              name: image.name,
            },
            options,
          )
          const id = `${join(group.directory, image.file)} (${locale}, ${format.id})`
          const other = outputs.get(output)
          if (other !== undefined) {
            throw new Error(
              `${other} and ${id} both export to "${output}". ` +
                'Give them different names, or change the path in the config.',
            )
          }
          outputs.set(output, id)
          return { name: image.name, file: join(group.directory, image.file), output }
        }

        if (format.kind === 'screenshot') {
          if (images.length > 0) {
            artworks.push({ ...base, id: key, cells: images.map(cell) })
          }
        } else if (isNamed(format)) {
          for (const image of images) {
            artworks.push({ ...base, id: `${key}/${image.name}`, cells: [cell(image, 0)] })
          }
        } else {
          artworks.push({ ...base, id: key, cells: images.slice(0, 1).map(cell) })
        }
      }
    }
  }

  return {
    locales: config.locales,
    styles: config.styles ?? [],
    captures,
    messages,
    artworks,
    warnings: [
      ...warnings,
      ...checkCaptures(config.locales, groups, captures),
      ...checkMessages(config.locales, messages),
    ],
  }
}
