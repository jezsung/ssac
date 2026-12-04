import type { Config as CoreConfig } from 'ssac-core'
import type { UserConfig } from 'vite'

export interface Config extends CoreConfig {
  /** Extra Vite config, such as plugins. */
  vite?: UserConfig
}

export function defineConfig(config: Config): Config {
  return config
}

export { defaultPath, directionOf, orientationOf, pointsOf, slotNames, storeLocaleOf } from 'ssac-core'
export type {
  ArtworkFormat,
  FormatDevice,
  FormatKind,
  ImagePath,
  PathOption,
  Rect,
  Size,
  SizeText,
  SlotId,
  SlotName,
  Store,
  StoreLocales,
} from 'ssac-core'
export { defineArtwork, useArtwork } from 'ssac-studio'
export type { ArtworkProps, Locale, Messages, Register } from 'ssac-studio'
