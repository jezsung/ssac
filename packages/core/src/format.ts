export type Store = 'appStore' | 'googlePlay'

export type FormatKind = 'screenshot' | 'asset'

export type FormatDevice = 'phone' | 'tablet' | 'foldable'

export interface Size {
  width: number
  height: number
}

export interface Rect {
  x: number
  y: number
  width: number
  height: number
}

/** A size written as `<width>x<height>` in pixels, such as `1320x2868`. */
export type SizeText = `${number}x${number}`

interface SlotSpec {
  name: string
  kind: FormatKind
  store: Store
  device?: FormatDevice
  /** The size used when the config doesn't set one. */
  pixels: Size
  pixelRatio: number
  /** Where fastlane uploads from, below the fastlane folder. Takes `{locale}`, `{format}`, `{number}` and `{name}`. */
  fastlanePath: string
  safeArea?: Rect
  /** App Store slots take only these sizes. */
  accepted?: Size[]
  /** Google Play slots take any size whose sides are in this range, and whose long side is at most twice the short. */
  range?: { min: number; max: number }
}

const slotSpecs = {
  'AppStore-iPhone69': {
    name: 'iPhone 6.9-inch',
    kind: 'screenshot',
    store: 'appStore',
    device: 'phone',
    pixels: { width: 1320, height: 2868 },
    pixelRatio: 3,
    fastlanePath: 'screenshots/{locale}/{format}_{number}_{name}.png',
    accepted: [
      { width: 1320, height: 2868 },
      { width: 1290, height: 2796 },
      { width: 1260, height: 2736 },
    ],
  },
  'AppStore-iPhone65': {
    name: 'iPhone 6.5-inch',
    kind: 'screenshot',
    store: 'appStore',
    device: 'phone',
    pixels: { width: 1284, height: 2778 },
    pixelRatio: 3,
    fastlanePath: 'screenshots/{locale}/{format}_{number}_{name}.png',
    accepted: [
      { width: 1284, height: 2778 },
      { width: 1242, height: 2688 },
    ],
  },
  'AppStore-iPhone63': {
    name: 'iPhone 6.3-inch',
    kind: 'screenshot',
    store: 'appStore',
    device: 'phone',
    pixels: { width: 1206, height: 2622 },
    pixelRatio: 3,
    fastlanePath: 'screenshots/{locale}/{format}_{number}_{name}.png',
    accepted: [
      { width: 1206, height: 2622 },
      { width: 1179, height: 2556 },
    ],
  },
  'AppStore-iPad13': {
    name: 'iPad 13-inch',
    kind: 'screenshot',
    store: 'appStore',
    device: 'tablet',
    pixels: { width: 2064, height: 2752 },
    pixelRatio: 2,
    fastlanePath: 'screenshots/{locale}/{format}_{number}_{name}.png',
    accepted: [
      { width: 2064, height: 2752 },
      { width: 2048, height: 2732 },
    ],
  },
  'AppStore-iPhoneDuoOuter': {
    name: 'iPhone Duo Outer',
    kind: 'screenshot',
    store: 'appStore',
    device: 'foldable',
    pixels: { width: 1398, height: 2034 },
    pixelRatio: 3,
    fastlanePath: 'screenshots/{locale}/{format}_{number}_{name}.png',
    accepted: [{ width: 1398, height: 2034 }],
  },
  'AppStore-iPhoneDuoInner': {
    name: 'iPhone Duo Inner',
    kind: 'screenshot',
    store: 'appStore',
    device: 'foldable',
    pixels: { width: 2007, height: 2853 },
    pixelRatio: 3,
    fastlanePath: 'screenshots/{locale}/{format}_{number}_{name}.png',
    accepted: [{ width: 2007, height: 2853 }],
  },
  'AppStore-ProductPageHeader': {
    name: 'Product page header',
    kind: 'asset',
    store: 'appStore',
    pixels: { width: 3840, height: 1646 },
    pixelRatio: 2,
    fastlanePath: 'creative_assets/{locale}/productPageHeader.png',
    safeArea: { x: 1097, y: 493, width: 1646, height: 661 },
    accepted: [{ width: 3840, height: 1646 }],
  },
  'AppStore-SearchResults': {
    name: 'Search results',
    kind: 'asset',
    store: 'appStore',
    pixels: { width: 3840, height: 2560 },
    pixelRatio: 2,
    fastlanePath: 'creative_assets/{locale}/searchResults.png',
    safeArea: { x: 836, y: 765, width: 2168, height: 1030 },
    accepted: [{ width: 3840, height: 2560 }],
  },
  'AppStore-Universal': {
    name: 'Universal asset',
    kind: 'asset',
    store: 'appStore',
    pixels: { width: 5244, height: 2950 },
    pixelRatio: 2,
    fastlanePath: 'creative_assets/{locale}/universal.png',
    safeArea: { x: 1921, y: 660, width: 1402, height: 962 },
    accepted: [{ width: 5244, height: 2950 }],
  },
  'AppStore-InAppEventCard': {
    name: 'In-App Event card',
    kind: 'asset',
    store: 'appStore',
    pixels: { width: 3840, height: 2160 },
    pixelRatio: 2,
    fastlanePath: 'creative_assets/{locale}/inAppEventCard/{name}.png',
    accepted: [{ width: 3840, height: 2160 }],
  },
  'AppStore-InAppEventDetails': {
    name: 'In-App Event details page',
    kind: 'asset',
    store: 'appStore',
    pixels: { width: 2160, height: 3840 },
    pixelRatio: 2,
    fastlanePath: 'creative_assets/{locale}/inAppEventDetails/{name}.png',
    accepted: [{ width: 2160, height: 3840 }],
  },
  'GooglePlay-Phone': {
    name: 'Android phone',
    kind: 'screenshot',
    store: 'googlePlay',
    device: 'phone',
    pixels: { width: 1080, height: 2160 },
    pixelRatio: 2.7,
    fastlanePath: 'metadata/android/{locale}/images/phoneScreenshots/{number}_{name}.png',
    range: { min: 320, max: 3840 },
  },
  'GooglePlay-Tablet7': {
    name: 'Android 7-inch tablet',
    kind: 'screenshot',
    store: 'googlePlay',
    device: 'tablet',
    pixels: { width: 1200, height: 1920 },
    pixelRatio: 2,
    fastlanePath: 'metadata/android/{locale}/images/sevenInchScreenshots/{number}_{name}.png',
    range: { min: 320, max: 3840 },
  },
  'GooglePlay-Tablet10': {
    name: 'Android 10-inch tablet',
    kind: 'screenshot',
    store: 'googlePlay',
    device: 'tablet',
    pixels: { width: 1600, height: 2560 },
    pixelRatio: 2,
    fastlanePath: 'metadata/android/{locale}/images/tenInchScreenshots/{number}_{name}.png',
    range: { min: 1080, max: 7680 },
  },
  'GooglePlay-FeatureGraphic': {
    name: 'Feature graphic',
    kind: 'asset',
    store: 'googlePlay',
    pixels: { width: 1024, height: 500 },
    pixelRatio: 2,
    fastlanePath: 'metadata/android/{locale}/images/featureGraphic.png',
    accepted: [{ width: 1024, height: 500 }],
  },
} satisfies Record<string, SlotSpec>

export type SlotName = keyof typeof slotSpecs

type ScreenshotSlotName = {
  [Name in SlotName]: (typeof slotSpecs)[Name]['kind'] extends 'screenshot' ? Name : never
}[SlotName]

/** A built-in slot, or a screenshot slot turned on its side. */
export type SlotId = SlotName | `${ScreenshotSlotName}-Landscape`

export const slotNames = Object.keys(slotSpecs) as SlotName[]

/** A store slot: its pixels, its pixel ratio and where its images are exported. */
export interface ArtworkFormat {
  /** The slot's name, such as `AppStore-iPhone69`. */
  id: SlotId
  name: string
  /** A screenshot slot lays a folder's files out in a row. An asset slot renders each file on its own. */
  kind: FormatKind
  store: Store
  device?: FormatDevice
  pixels: Size
  /** Pixels per point. Artwork is laid out in points, where one CSS pixel is one point. */
  pixelRatio: number
  /** Where fastlane uploads the slot's images from, below the fastlane folder. */
  fastlanePath: string
  /** The area the store never crops, in pixels. */
  safeArea?: Rect
}

const PLACEHOLDER = /\{(\w+)\}/g

const LANDSCAPE = '-Landscape'

const RATIOS = [1, 1.25, 1.5, 2, 2.5, 2.7, 2.75, 3, 3.5, 4]

const isWhole = (value: number) => Math.abs(value - Math.round(value)) < 1e-6

const sizeText = (size: Size) => `${size.width}x${size.height}`

export function pointsOf(format: ArtworkFormat): Size {
  return {
    width: Math.round(format.pixels.width / format.pixelRatio),
    height: Math.round(format.pixels.height / format.pixelRatio),
  }
}

export function orientationOf(format: ArtworkFormat): 'portrait' | 'landscape' {
  return format.pixels.width > format.pixels.height ? 'landscape' : 'portrait'
}

/** Whether a format exports one image per name, such as In-App Event cards, rather than one per locale. */
export function isNamed(format: ArtworkFormat): boolean {
  return format.fastlanePath.includes('{name}')
}

export function fillPath(template: string, values: Record<string, string>): string {
  return template.replace(PLACEHOLDER, (_, key: string) => {
    const value = values[key]
    if (value === undefined) {
      const known = Object.keys(values)
        .map((name) => `{${name}}`)
        .join(', ')
      throw new Error(`Unknown placeholder {${key}} in "${template}". Use ${known}.`)
    }
    return value
  })
}

export function parseSize(text: string): Size {
  const match = /^(\d+)x(\d+)$/.exec(text)
  if (!match) {
    throw new Error(`"${text}" is not a size. Write it as <width>x<height>, such as 1320x2868.`)
  }
  return { width: Number(match[1]), height: Number(match[2]) }
}

export function isSlotName(name: string): name is SlotName {
  return Object.hasOwn(slotSpecs, name)
}

/** Whether a name is a built-in slot, or a screenshot slot with `-Landscape`. */
export function isSlotId(name: string): name is SlotId {
  if (isSlotName(name)) {
    return true
  }
  const base = name.endsWith(LANDSCAPE) ? name.slice(0, -LANDSCAPE.length) : ''
  return isSlotName(base) && slotSpecs[base].kind === 'screenshot'
}

function checkSize(id: string, spec: SlotSpec, pixels: Size) {
  if (spec.accepted) {
    if (!spec.accepted.some((size) => size.width === pixels.width && size.height === pixels.height)) {
      const sizes = spec.accepted.map(sizeText).join(', ')
      throw new Error(`${id} can't be ${sizeText(pixels)}. ${spec.name} takes ${sizes}.`)
    }
    return
  }
  const { min, max } = spec.range!
  const short = Math.min(pixels.width, pixels.height)
  const long = Math.max(pixels.width, pixels.height)
  if (short < min || long > max) {
    throw new Error(`${id} can't be ${sizeText(pixels)}. Each side must be between ${min} and ${max} pixels.`)
  }
  if (long > short * 2) {
    throw new Error(`${id} can't be ${sizeText(pixels)}. The long side can be at most twice the short side.`)
  }
}

function ratioFor(id: string, spec: SlotSpec, pixels: Size): number {
  if (pixels.width === spec.pixels.width && pixels.height === spec.pixels.height) {
    return spec.pixelRatio
  }
  if (spec.accepted) {
    return spec.pixelRatio
  }
  const target = Math.min(spec.pixels.width, spec.pixels.height) / spec.pixelRatio
  const short = Math.min(pixels.width, pixels.height)
  const fits = RATIOS.filter((ratio) => isWhole(pixels.width / ratio) && isWhole(pixels.height / ratio))
  if (fits.length === 0) {
    throw new Error(
      `${id} can't be laid out at ${sizeText(pixels)}: no pixel ratio of ${RATIOS.join(', ')} divides it into ` +
        'whole points. Pick a size whose sides are both even, for example.',
    )
  }
  return fits.reduce((best, ratio) =>
    Math.abs(short / ratio - target) < Math.abs(short / best - target) ? ratio : best,
  )
}

/** The format of a slot, at the size the config gives it, or at its default size. */
export function resolveSlot(id: SlotId, size?: SizeText): ArtworkFormat {
  const landscape = !isSlotName(id)
  const name = (landscape ? id.slice(0, -LANDSCAPE.length) : id) as SlotName
  const spec: SlotSpec = slotSpecs[name]
  const pixels = size === undefined ? spec.pixels : parseSize(size)
  checkSize(name, spec, pixels)
  const format: ArtworkFormat = {
    id,
    name: spec.name,
    kind: spec.kind,
    store: spec.store,
    device: spec.device,
    pixels,
    pixelRatio: ratioFor(name, spec, pixels),
    fastlanePath: spec.fastlanePath,
    safeArea: spec.safeArea,
  }
  if (!landscape) {
    return format
  }
  return {
    ...format,
    name: `${format.name} Landscape`,
    pixels: { width: pixels.height, height: pixels.width },
  }
}
