import { ARTWORKS_DIR } from './config'
import type { GroupSource } from './manifest'

const EXTENSIONS = ['png', 'jpg', 'jpeg', 'webp', 'avif']

const IMAGE = new RegExp(`\\.(${EXTENSIONS.join('|')})$`, 'i')

/**
 * Where an image's captures are, below `captures/`. Mirrors `artworks/` with the locale in front: the image
 * `artworks/AppStore-iPhone69/01-today.tsx` in `ko` looks in `ko/AppStore-iPhone69/`, and
 * `artworks/GooglePlay-FeatureGraphic.tsx` in `ko/`.
 */
export function captureFolder(artwork: { locale: string; captureDir: string }): string {
  return artwork.captureDir ? `${artwork.locale}/${artwork.captureDir}` : artwork.locale
}

/** The paths a capture may have, one per image extension, below `captures/`. */
export function captureCandidates(name: string, artwork: { locale: string; captureDir: string }): string[] {
  const base = `${captureFolder(artwork)}/${name}`
  return EXTENSIONS.map((extension) => `${base}.${extension}`)
}

/** The capture's path below `captures/`, or undefined when there is none. */
export function resolveCapture(
  name: string,
  artwork: { locale: string; captureDir: string },
  captures: Set<string> | string[],
): string | undefined {
  const known = captures instanceof Set ? captures : new Set(captures)
  return captureCandidates(name, artwork).find((candidate) => known.has(candidate))
}

/**
 * Checks that `captures/` mirrors `artworks/`: every capture is in a locale's folder, in a folder named after an
 * artwork folder, and every locale has the same captures.
 */
export function checkCaptures(locales: string[], groups: GroupSource[], captures: string[]): string[] {
  const warnings: string[] = []
  const folders = new Set(groups.filter((group) => group.directory !== ARTWORKS_DIR).map((group) => group.name))
  const files = new Set(groups.filter((group) => !folders.has(group.name)).map((group) => group.name))
  const byLocale = new Map<string, Set<string>>(locales.map((locale) => [locale, new Set()]))

  for (const capture of captures) {
    const [locale, ...rest] = capture.split('/')
    if (rest.length === 0) {
      warnings.push(`captures/${capture} isn't in a locale's folder. Move it to captures/<locale>/.`)
      continue
    }
    const names = byLocale.get(locale!)
    if (!names) {
      warnings.push(`captures/${locale}/ isn't a locale in the config: ${locales.join(', ')}.`)
      continue
    }
    if (!IMAGE.test(capture)) {
      continue
    }
    const relative = rest.join('/')
    const name = relative.replace(IMAGE, '')
    if (rest.length === 1 ? !files.has(name) : rest.length > 2 || !folders.has(rest[0]!)) {
      warnings.push(
        `captures/${capture} doesn't mirror an artwork. ` +
          'Put a capture in captures/<locale>/<artwork folder>/, or name it after a single-image artwork file.',
      )
      continue
    }
    names.add(name)
  }

  const all = new Set([...byLocale.values()].flatMap((names) => [...names]))
  for (const name of [...all].sort()) {
    const missing = locales.filter((locale) => !byLocale.get(locale)!.has(name))
    if (missing.length > 0) {
      const has = locales.filter((locale) => byLocale.get(locale)!.has(name))
      warnings.push(`captures/${missing.join(', ')}/${name} is missing. ${has.join(', ')} has it.`)
    }
  }
  return warnings
}
