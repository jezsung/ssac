import type { Config } from './config'
import { type ArtworkFormat, type FormatKind, type SlotId, type Store, fillPath } from './format'

/** What an export path can be made of. */
export interface ImagePath {
  store: Store
  /** The slot, such as `AppStore-iPhone69`. */
  slot: SlotId
  /** `screenshot` for a row of screenshots, `asset` for single and named images. */
  kind: FormatKind
  /** Whether the slot takes one image per name, such as In-App Event cards. */
  named: boolean
  /** The folder or file in `artworks/`: the slot, or an alias. */
  group: string
  /** The locale, as the config writes it. */
  locale: string
  /** The store's code for the locale, such as `ko-KR` on Google Play. */
  storeLocale: string
  /** The position in the row, from 0. */
  index: number
  /** The position in the row, from `01`. */
  number: string
  /** The image's name: its file's name without the number and extension. */
  name: string
}

/** A template, such as `'{locale}/{slot}/{number}-{name}.png'`, or a function returning the path. */
export type PathOption = string | ((image: ImagePath) => string)

export const PATH_PLACEHOLDERS = ['locale', 'storeLocale', 'store', 'slot', 'group', 'number', 'name'] as const

/** `en-US/AppStore-iPhone69/01-today.png`, `en-US/GooglePlay-FeatureGraphic.png`, `en-US/AppStore-InAppEventCard/launch.png`. */
export function defaultPath(image: ImagePath): string {
  if (image.kind === 'screenshot') {
    return `${image.locale}/${image.slot}/${image.number}-${image.name}.png`
  }
  return image.named ? `${image.locale}/${image.slot}/${image.name}.png` : `${image.locale}/${image.slot}.png`
}

/** The path fastlane's `deliver` and `supply` upload from, below the fastlane folder. */
export function fastlanePath(format: ArtworkFormat, image: ImagePath): string {
  return fillPath(format.fastlanePath, {
    locale: image.storeLocale,
    format: format.name,
    number: image.number,
    name: image.name,
  })
}

function templatePath(template: string, image: ImagePath): string {
  return fillPath(template, {
    locale: image.locale,
    storeLocale: image.storeLocale,
    store: image.store,
    slot: image.slot,
    group: image.group,
    number: image.number,
    name: image.name,
  })
}

const join = (...parts: string[]) => parts.filter((part) => part !== '' && part !== '.').join('/')

/** Where an image is exported, relative to the root. */
export function exportPath(
  config: Config,
  format: ArtworkFormat,
  image: ImagePath,
  options: { fastlane?: boolean } = {},
): string {
  if (options.fastlane) {
    const folders = config.fastlane ?? 'fastlane'
    const folder = typeof folders === 'string' ? folders : (folders[image.store] ?? 'fastlane')
    return join(folder, fastlanePath(format, image))
  }
  const option = config.path
  const relative =
    option === undefined ? defaultPath(image) : typeof option === 'string' ? templatePath(option, image) : option(image)
  if (typeof relative !== 'string' || !relative.endsWith('.png') || relative.startsWith('/')) {
    throw new Error(
      `The path for ${image.group}/${image.name} (${image.locale}, ${image.slot}) is ${JSON.stringify(relative)}. ` +
        'It must be relative to the output folder and end with .png.',
    )
  }
  return join(config.output ?? 'out', relative)
}
