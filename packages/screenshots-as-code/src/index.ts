import type { Config as CoreConfig } from 'sac-core'
import type { UserConfig } from 'vite'

export interface Config extends CoreConfig {
  /** Extra Vite config, such as plugins. */
  vite?: UserConfig
}

export function defineConfig(config: Config): Config {
  return config
}

export { defaultPath, directionOf, orientationOf, pointsOf, slotNames, storeLocaleOf } from 'sac-core'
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
} from 'sac-core'
export { useArtwork } from 'sac-studio'
export type { ArtworkProps, Locale, Messages, Register } from 'sac-studio'
