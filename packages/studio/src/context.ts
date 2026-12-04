import { type ComponentType, type Context, type ReactNode, createContext, useContext } from 'react'

import type { ArtworkFormat, Messages as AnyMessages } from 'ssac-core'

/** Augmented by the generated `ssac-env.d.ts` with the config's locales and the first locale's messages. */
// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export interface Register {}

export type Locale = Register extends { locale: infer L extends string } ? L : string

export type Messages = Register extends { messages: infer M } ? M : AnyMessages

/** What every artwork component receives. */
export interface ArtworkProps {
  locale: Locale
  format: ArtworkFormat
  /** The group's folder. */
  group: string
  /** The file's name, without its number and extension. */
  name: string
  /** The position in the row. 0 for an asset. */
  index: number
  /** The number of images in the row. 1 for an asset. */
  count: number
  direction: 'ltr' | 'rtl'
  /**
   * The locale's messages, from `messages/<locale>.json`, typed as the first locale's. Reading one that the locale
   * doesn't have throws.
   */
  messages: Messages
  /**
   * The URL of a capture, from the folder that mirrors this image's: `captures/<locale>/<folder>/`. With no name,
   * the image's own capture, named like its file without the number: `01-today.tsx` takes `today.png`. Throws when
   * there is none.
   */
  capture: (name?: string) => string
}

const key = Symbol.for('ssac/artwork')

const store = globalThis as { [key]?: Context<ArtworkProps | null> }

export const ArtworkContext: Context<ArtworkProps | null> = (store[key] ??= createContext<ArtworkProps | null>(null))

/**
 * Types an image's component, or a group's background, without importing its props:
 *
 *     export default defineArtwork(function Today({ locale, capture }) {
 *       return <DeviceFrame src={capture('today')} />
 *     })
 *
 * Name the function. An anonymous one still renders, but each edit reloads the studio instead of hot reloading.
 */
export function defineArtwork(component: (props: ArtworkProps) => ReactNode): ComponentType<ArtworkProps> {
  return component
}

/** The props of the artwork a component is rendered in, for components nested below the file's own. */
export function useArtwork(): ArtworkProps {
  const artwork = useContext(ArtworkContext)
  if (!artwork) {
    throw new Error('useArtwork() must be called inside an artwork.')
  }
  return artwork
}
