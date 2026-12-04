import {
  Component,
  type ComponentType,
  type LazyExoticComponent,
  type ReactNode,
  Suspense,
  lazy,
  useEffect,
  useMemo,
} from 'react'
import { capturesBase, manifest, modules } from 'virtual:ssac/project'

import {
  type ManifestArtwork,
  captureFolder,
  localizeMessages,
  orientationOf,
  pointsOf,
  resolveCapture,
} from 'ssac-core'

import { type ArtworkProps, ArtworkContext, type Locale, type Messages } from './context'

/** Reports how a slot ended: mounted, or failed with a message. */
export type SlotListener = (slot: string, error?: string) => void

const components = new Map<string, LazyExoticComponent<ComponentType<ArtworkProps>>>()

function componentOf(file: string): ComponentType<ArtworkProps> {
  let component = components.get(file)
  if (!component) {
    const load = modules[file]
    component = lazy(async () => {
      if (!load) {
        throw new Error(`${file} is not part of the project.`)
      }
      const module = await load()
      if (typeof module.default !== 'function') {
        throw new Error(`${file} must default-export a component.`)
      }
      return module
    })
    components.set(file, component)
  }
  return component
}

function Mounted({ onMounted }: { onMounted: () => void }): ReactNode {
  useEffect(onMounted, [onMounted])
  return null
}

/** Fires after a hot update, so that a boundary showing an error tries its content again. */
export const updates = new EventTarget()

class Boundary extends Component<
  { file: string; onError: (message: string) => void; children: ReactNode },
  { error?: string }
> {
  state: { error?: string } = {}

  static getDerivedStateFromError(error: unknown) {
    return { error: error instanceof Error ? error.message : String(error) }
  }

  retry = () => {
    if (this.state.error !== undefined) {
      this.setState({ error: undefined })
    }
  }

  componentDidMount() {
    updates.addEventListener('update', this.retry)
  }

  componentWillUnmount() {
    updates.removeEventListener('update', this.retry)
  }

  componentDidCatch(error: unknown) {
    this.props.onError(error instanceof Error ? error.message : String(error))
  }

  render() {
    if (this.state.error !== undefined) {
      return (
        <div className="ssac-error">
          {this.props.file}
          {'\n\n'}
          {this.state.error}
        </div>
      )
    }
    return this.props.children
  }
}

function Slot({
  slot,
  file,
  props,
  onSlot,
}: {
  slot: string
  file: string
  props: ArtworkProps
  onSlot?: SlotListener
}): ReactNode {
  const Content = componentOf(file)
  const handlers = useMemo(
    () => ({
      mounted: () => onSlot?.(slot),
      failed: (message: string) => onSlot?.(slot, `${file}: ${message}`),
    }),
    [slot, file, onSlot],
  )
  return (
    <Boundary file={file} onError={handlers.failed}>
      <ArtworkContext value={props}>
        <Suspense fallback={null}>
          <Content {...props} />
          <Mounted onMounted={handlers.mounted} />
        </Suspense>
      </ArtworkContext>
    </Boundary>
  )
}

export function slotsOf(artwork: ManifestArtwork): string[] {
  return [
    ...(artwork.panorama ? ['panorama'] : []),
    ...artwork.cells.flatMap((_, index) =>
      artwork.background ? [`background-${index}`, `cell-${index}`] : [`cell-${index}`],
    ),
  ]
}

/** An artwork at its natural size, where one CSS pixel is one point. */
export function Artwork({ artwork, onSlot }: { artwork: ManifestArtwork; onSlot?: SlotListener }): ReactNode {
  const { format, cells } = artwork
  const points = pointsOf(format)

  const props = useMemo(() => {
    const captures = new Set(manifest.captures)
    const captureOf =
      (own: string) =>
      (name?: string): string => {
        const wanted = name ?? own
        const found = resolveCapture(wanted, artwork, captures)
        if (found === undefined) {
          throw new Error(
            `No capture ${wanted} for ${artwork.locale}. Add captures/${captureFolder(artwork)}/${wanted}.png ` +
              '(or .jpg, .webp, .avif).',
          )
        }
        return capturesBase + found.split('/').map(encodeURIComponent).join('/')
      }
    const base = {
      locale: artwork.locale as Locale,
      format,
      group: artwork.group,
      count: cells.length,
      direction: artwork.direction,
      messages: localizeMessages(
        manifest.messages[manifest.locales[0]!] ?? {},
        manifest.messages[artwork.locale],
        artwork.locale,
      ) as Messages,
    }
    return {
      cells: cells.map((cell, index): ArtworkProps => ({
        ...base,
        name: cell.name,
        index,
        capture: captureOf(cell.name),
      })),
      panorama: { ...base, name: 'panorama', index: 0, capture: captureOf('panorama') } satisfies ArtworkProps,
    }
  }, [artwork, format, cells])

  const attributes = {
    'data-format': format.id,
    'data-store': format.store === 'appStore' ? 'app-store' : 'google-play',
    'data-device': format.device,
    'data-orientation': orientationOf(format),
  }

  const cell = (index: number, content: ReactNode) => (
    <div key={index} className="ssac-cell" style={points} data-ssac-cell={cells[index]!.name} {...attributes}>
      {content}
    </div>
  )

  return (
    <div
      className="ssac-row"
      data-ssac-artwork=""
      lang={artwork.locale}
      dir={artwork.direction}
      style={{ width: points.width * cells.length, height: points.height }}
    >
      {artwork.panorama && (
        <div className="ssac-panorama" {...attributes}>
          <Slot slot="panorama" file={artwork.panorama} props={props.panorama} onSlot={onSlot} />
        </div>
      )}
      {artwork.background && (
        <div className="ssac-layer">
          {cells.map((_, index) =>
            cell(
              index,
              <Slot
                slot={`background-${index}`}
                file={artwork.background!}
                props={props.cells[index]!}
                onSlot={onSlot}
              />,
            ),
          )}
        </div>
      )}
      <div className="ssac-content">
        {cells.map((item, index) =>
          cell(index, <Slot slot={`cell-${index}`} file={item.file} props={props.cells[index]!} onSlot={onSlot} />),
        )}
      </div>
    </div>
  )
}
