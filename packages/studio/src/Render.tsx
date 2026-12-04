import { type ReactNode, useCallback, useEffect, useRef } from 'react'
import type { RenderApi } from 'ssac-core'
import { manifest } from 'virtual:ssac/project'

import { Artwork, slotsOf } from './Artwork'

const frames = (count: number) =>
  new Promise<void>((resolve) => {
    const step = (left: number) => (left === 0 ? resolve() : requestAnimationFrame(() => step(left - 1)))
    step(count)
  })

/** One artwork with nothing around it, driven by the exporter through `globalThis.__ssac`. */
export function Render({ id }: { id: string }): ReactNode {
  const artwork = manifest.artworks.find((candidate) => candidate.id === id)
  const stage = useRef<HTMLDivElement>(null)
  const slots = useRef({
    pending: new Set(artwork ? slotsOf(artwork) : []),
    errors: [] as string[],
    settled: [] as (() => void)[],
  })

  const onSlot = useCallback((slot: string, error?: string) => {
    const state = slots.current
    if (error !== undefined) {
      state.errors.push(error)
    }
    state.pending.delete(slot)
    if (state.pending.size === 0) {
      state.settled.splice(0).forEach((resolve) => resolve())
    }
  }, [])

  useEffect(() => {
    document.documentElement.classList.add('ssac-render')
    const state = slots.current
    const api: RenderApi = {
      async ready(): Promise<string[]> {
        if (!artwork) {
          return [`There is no artwork "${id}".`]
        }
        if (state.pending.size > 0) {
          await new Promise<void>((resolve) => state.settled.push(resolve))
        }
        const images = [...(stage.current?.querySelectorAll('img') ?? [])]
        for (const image of images) {
          image.loading = 'eager'
        }
        await document.fonts.ready
        await Promise.all(
          images.map((image) =>
            image.decode().catch(() => {
              state.errors.push(`Image failed to load: ${image.getAttribute('src')}`)
            }),
          ),
        )
        await document.fonts.ready
        await frames(2)
        return [...new Set(state.errors)]
      },
      async show(index: number): Promise<void> {
        const element = stage.current
        const cell = element?.querySelectorAll<HTMLElement>('.ssac-content > .ssac-cell')[index]
        if (!element || !cell) {
          throw new Error(`There is no image ${index}.`)
        }
        element.style.transform = ''
        const offset = cell.getBoundingClientRect().left - element.getBoundingClientRect().left
        element.style.transform = `translateX(${-offset}px)`
        await frames(2)
      },
    }
    ;(globalThis as unknown as { __ssac: RenderApi }).__ssac = api
  }, [artwork, id])

  if (!artwork) {
    return <div className="ssac-error">There is no artwork "{id}".</div>
  }
  return (
    <div ref={stage} className="ssac-stage">
      <Artwork artwork={artwork} onSlot={onSlot} />
    </div>
  )
}
