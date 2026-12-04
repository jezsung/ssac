import { Link } from '@tanstack/react-router'
import { ExternalLinkIcon, ImagesIcon, RulerIcon, TriangleAlertIcon, ZoomInIcon, ZoomOutIcon } from 'lucide-react'
import { type ReactNode, type RefObject, useEffect, useRef, useState } from 'react'
import { type ManifestArtwork, pointsOf } from 'ssac-core'
import { manifest } from 'virtual:ssac/project'

import { Artwork } from './Artwork'
import { Alert, AlertTitle } from './components/ui/alert'
import { Button } from './components/ui/button'
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from './components/ui/empty'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from './components/ui/select'
import { Toggle } from './components/ui/toggle'
import { Tooltip, TooltipContent, TooltipTrigger } from './components/ui/tooltip'
import { type StudioSearch, studioRoute } from './router'

const ALL_GROUPS = '*'

function useNearViewport<T extends Element>(): [RefObject<T | null>, boolean] {
  const ref = useRef<T>(null)
  const [near, setNear] = useState(false)
  useEffect(() => {
    const element = ref.current
    if (!element) {
      return
    }
    const observer = new IntersectionObserver(([entry]) => setNear(entry?.isIntersecting ?? false), {
      rootMargin: '100% 50%',
    })
    observer.observe(element)
    return () => observer.disconnect()
  }, [])
  return [ref, near]
}

function useViewport() {
  const [size, setSize] = useState({ width: window.innerWidth, height: window.innerHeight })
  useEffect(() => {
    const onResize = () => setSize({ width: window.innerWidth, height: window.innerHeight })
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])
  return size
}

function Guides({ artwork }: { artwork: ManifestArtwork }): ReactNode {
  const { format, cells } = artwork
  const count = cells.length
  const area = format.safeArea
  return (
    <div className="ss:pointer-events-none ss:absolute ss:inset-0">
      {cells.slice(1).map((_, index) => (
        <div
          key={index}
          className="ss:absolute ss:inset-y-0 ss:border-l ss:border-dashed ss:border-seam"
          style={{ left: `${((index + 1) / count) * 100}%` }}
        />
      ))}
      {area &&
        cells.map((_, index) => (
          <div
            key={index}
            className="ss:absolute ss:border ss:border-safe"
            style={{
              left: `${((index + area.x / format.pixels.width) / count) * 100}%`,
              top: `${(area.y / format.pixels.height) * 100}%`,
              width: `${(area.width / format.pixels.width / count) * 100}%`,
              height: `${(area.height / format.pixels.height) * 100}%`,
            }}
          />
        ))}
    </div>
  )
}

function ArtworkRow({
  artwork,
  height: rowHeight,
  width,
  guides,
}: {
  artwork: ManifestArtwork
  height: number
  width: number
  guides: boolean
}): ReactNode {
  const [ref, near] = useNearViewport<HTMLDivElement>()
  const { format, cells } = artwork
  const points = pointsOf(format)
  const scale = Math.min(rowHeight / points.height, cells.length === 1 ? width / points.width : Infinity)
  const height = points.height * scale
  const detail = format.kind === 'screenshot' ? `${cells.length} screenshots` : cells[0]!.name
  return (
    <section className="ss:flex ss:flex-col ss:gap-3">
      <header className="ss:flex ss:items-center ss:gap-3 ss:px-6">
        <h2 className="ss:font-semibold">
          {artwork.group} · {format.name}
        </h2>
        <p className="ss:text-muted-foreground">
          {format.pixels.width} × {format.pixels.height} · {detail} · {artwork.storeLocale}
        </p>
        <Button variant="link" size="sm" asChild>
          <Link to="/render" search={{ id: artwork.id }} target="_blank">
            Open
            <ExternalLinkIcon data-icon="inline-end" />
          </Link>
        </Button>
      </header>
      <div className="ss:overflow-x-auto ss:px-6">
        <div
          ref={ref}
          className="ss:relative ss:bg-stage"
          style={{ width: points.width * cells.length * scale, height }}
        >
          {near && (
            <div className="ss:absolute ss:top-0 ss:left-0 ss:origin-top-left" style={{ transform: `scale(${scale})` }}>
              <Artwork artwork={artwork} />
            </div>
          )}
          {guides && <Guides artwork={artwork} />}
        </div>
      </div>
    </section>
  )
}

function Toolbar({
  search,
  height,
  images,
  update,
}: {
  search: StudioSearch
  height: number
  images: number
  update: (change: Partial<StudioSearch>) => void
}): ReactNode {
  const groups = [...new Set(manifest.artworks.map((artwork) => artwork.group))]
  return (
    <header className="ss:flex ss:items-center ss:gap-2 ss:border-b ss:px-6 ss:py-3">
      {manifest.locales.length > 1 && (
        <Select value={search.locale ?? manifest.locales[0]} onValueChange={(locale) => update({ locale })}>
          <SelectTrigger size="sm" aria-label="Locale">
            <SelectValue />
          </SelectTrigger>
          <SelectContent data-ssac-ui="">
            <SelectGroup>
              {manifest.locales.map((locale) => (
                <SelectItem key={locale} value={locale}>
                  {locale}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      )}
      {groups.length > 1 && (
        <Select
          value={search.group ?? ALL_GROUPS}
          onValueChange={(group) => update({ group: group === ALL_GROUPS ? undefined : group })}
        >
          <SelectTrigger size="sm" aria-label="Folder">
            <SelectValue />
          </SelectTrigger>
          <SelectContent data-ssac-ui="">
            <SelectGroup>
              <SelectItem value={ALL_GROUPS}>All folders</SelectItem>
              {groups.map((group) => (
                <SelectItem key={group} value={group}>
                  {group}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      )}
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant="outline"
            size="icon-sm"
            aria-label="Zoom out"
            onClick={() => update({ height: height / 1.25 })}
          >
            <ZoomOutIcon />
          </Button>
        </TooltipTrigger>
        <TooltipContent data-ssac-ui="">Zoom out</TooltipContent>
      </Tooltip>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant="outline"
            size="icon-sm"
            aria-label="Zoom in"
            onClick={() => update({ height: height * 1.25 })}
          >
            <ZoomInIcon />
          </Button>
        </TooltipTrigger>
        <TooltipContent data-ssac-ui="">Zoom in</TooltipContent>
      </Tooltip>
      <Button variant="outline" size="sm" onClick={() => update({ height: undefined })}>
        Fit
      </Button>
      <Toggle
        variant="outline"
        size="sm"
        pressed={search.guides !== false}
        onPressedChange={(pressed) => update({ guides: pressed ? undefined : false })}
      >
        <RulerIcon data-icon="inline-start" />
        Guides
      </Toggle>
      <p className="ss:ml-auto ss:text-muted-foreground">
        {images} {images === 1 ? 'image' : 'images'} · <code>ssac export</code> writes them to their export paths
      </p>
    </header>
  )
}

export function Studio(): ReactNode {
  const search = studioRoute.useSearch()
  const navigate = studioRoute.useNavigate()
  const viewport = useViewport()

  const update = (change: Partial<StudioSearch>) => {
    void navigate({ search: (current) => ({ ...current, ...change }), replace: true })
  }

  const locale = search.locale ?? manifest.locales[0]!
  const height = search.height ?? Math.min(Math.max(viewport.height - 190, 240), 1400)
  const artworks = manifest.artworks.filter(
    (artwork) => artwork.locale === locale && (!search.group || artwork.group === search.group),
  )
  const images = artworks.reduce((sum, artwork) => sum + artwork.cells.length, 0)

  return (
    <div
      data-ssac-ui=""
      className="ss:fixed ss:inset-0 ss:flex ss:flex-col ss:bg-background ss:text-sm ss:text-foreground"
    >
      <Toolbar search={search} height={height} images={images} update={update} />
      <main className="ss:flex ss:flex-1 ss:flex-col ss:gap-10 ss:overflow-y-auto ss:py-7">
        {manifest.warnings.length > 0 && (
          <div className="ss:flex ss:flex-col ss:gap-2 ss:px-6">
            {manifest.warnings.map((warning) => (
              <Alert key={warning} className="ss:border-warning/40 ss:text-warning">
                <TriangleAlertIcon />
                <AlertTitle className="ss:line-clamp-none ss:font-normal">{warning}</AlertTitle>
              </Alert>
            ))}
          </div>
        )}
        {artworks.length === 0 ? (
          <Empty>
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <ImagesIcon />
              </EmptyMedia>
              <EmptyTitle>No artwork yet</EmptyTitle>
              <EmptyDescription>
                Add a folder to <code>artworks/</code> named after a slot, such as{' '}
                <code>artworks/AppStore-iPhone69</code>, with one <code>.tsx</code> file per screenshot.
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          artworks.map((artwork) => (
            <ArtworkRow
              key={artwork.id}
              artwork={artwork}
              height={height}
              width={viewport.width - 48}
              guides={search.guides !== false}
            />
          ))
        )}
      </main>
    </div>
  )
}
