import type { SizeText, SlotId, SlotName, Store } from './format'
import type { StoreLocales } from './locale'
import type { PathOption } from './paths'

export interface Config {
  /** Every artwork is rendered once per locale. */
  locales: string[]
  /** Where images are exported, relative to the config file. `out` by default. */
  output?: string
  /**
   * Each image's path below `output`. A template with `{locale}`, `{storeLocale}`, `{store}`, `{slot}`, `{group}`,
   * `{number}` and `{name}`, or a function that takes them and returns the path. By default,
   * `{locale}/{slot}/{number}-{name}.png` for screenshots, `{locale}/{slot}.png` for single images, and
   * `{locale}/{slot}/{name}.png` for named images.
   */
  path?: PathOption
  /**
   * The fastlane folder that `--fastlane` exports to, relative to the config file: one folder, or one per store, such as
   * `{ appStore: '../ios/fastlane', googlePlay: '../android/fastlane' }`. `fastlane` by default.
   */
  fastlane?: string | Partial<Record<Store, string>>
  /** Stylesheets loaded with every artwork, relative to the config file. */
  styles?: string[]
  /**
   * Sizes for slots, in pixels, where the default doesn't suit: `{ 'GooglePlay-Tablet7': '1200x1920' }`. App Store
   * slots take one of Apple's accepted sizes. Google Play slots take any size in Play's range.
   */
  sizes?: Partial<Record<SlotName, SizeText>>
  /**
   * Folder names of your own that render one design in several slots:
   * `{ Phone: ['AppStore-iPhone69', 'GooglePlay-Phone'] }`.
   */
  aliases?: Record<string, SlotId[]>
  /** Names the store's folder for a locale, when the built-in table gets it wrong. */
  storeLocales?: StoreLocales
  /** Extra Vite config, such as plugins. Typed as Vite's `UserConfig` by `screenshots-as-code`'s `defineConfig`. */
  vite?: object
}

/** The folder, below the root, whose folders and files are named after slots and aliases. */
export const ARTWORKS_DIR = 'artworks'
