import { Outlet, createRootRoute, createRoute, createRouter } from '@tanstack/react-router'
import { manifest } from 'virtual:ssac/project'

import { Render } from './Render'
import { Studio } from './Studio'

export interface StudioSearch {
  /** One of the config's locales. The first when unset. */
  locale?: string
  /** A folder or file in `artworks/`. Every one when unset. */
  group?: string
  /** The height of a row, in CSS pixels. Fits the window when unset. */
  height?: number
  /** Whether seams and safe areas are outlined. On when unset. */
  guides?: boolean
}

export interface RenderSearch {
  /** The artwork's id in the manifest. */
  id: string
}

const rootRoute = createRootRoute({ component: Outlet })

export const studioRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  validateSearch: (search: Record<string, unknown>): StudioSearch => {
    const height = Number(search.height)
    return {
      locale: typeof search.locale === 'string' && manifest.locales.includes(search.locale) ? search.locale : undefined,
      group: typeof search.group === 'string' && search.group !== '' ? search.group : undefined,
      height: Number.isFinite(height) && height > 0 ? Math.round(height) : undefined,
      guides: search.guides === false ? false : undefined,
    }
  },
  component: Studio,
})

export const renderRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/render',
  validateSearch: (search: Record<string, unknown>): RenderSearch => ({
    id: typeof search.id === 'string' ? search.id : '',
  }),
  component: function RenderPage() {
    const { id } = renderRoute.useSearch()
    return <Render id={id} />
  },
})

export const router = createRouter({
  routeTree: rootRoute.addChildren([studioRoute, renderRoute]),
})

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}
