import path from 'node:path'
import type { Plugin, ViteDevServer } from 'vite'

import { ARTWORKS_DIR, PROJECT_MODULE } from 'sac-core'
import { CAPTURES_DIR, MESSAGES_DIR, type LoadOptions, type Project, loadProject, writeEnvTypes } from './project'

const PROJECT_ID = PROJECT_MODULE
const ENTRY_ID = 'virtual:sac/entry'
const resolved = (id: string) => `\0${id}`

const HTML = `<!doctype html>
<html>
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>SaC</title>
  </head>
  <body>
    <div id="screenshots-as-code"></div>
    <script type="module" src="/@id/${ENTRY_ID}"></script>
  </body>
</html>
`

function projectModule(project: Project): string {
  const { manifest } = project
  const files = new Set<string>()
  for (const artwork of manifest.artworks) {
    if (artwork.background) {
      files.add(artwork.background)
    }
    if (artwork.panorama) {
      files.add(artwork.panorama)
    }
    for (const cell of artwork.cells) {
      files.add(cell.file)
    }
  }
  const styles = manifest.styles.map((style) => `import ${JSON.stringify('/' + path.posix.normalize(style))}`)
  const modules = [...files].map((file) => `  ${JSON.stringify(file)}: () => import(${JSON.stringify('/' + file)}),`)
  return [
    ...styles,
    `export const manifest = ${JSON.stringify(manifest)}`,
    `export const modules = {\n${modules.join('\n')}\n}`,
    `export const capturesBase = ${JSON.stringify(`/${CAPTURES_DIR}/`)}`,
  ].join('\n')
}

export interface PluginState {
  project: Project
  /** How the project is loaded, again on every reload. */
  options?: LoadOptions
  /** Set when the project failed to reload. The studio shows it until the next successful reload. */
  error?: string
}

export function sacPlugin(state: PluginState): Plugin {
  const structural = /(^|\/)sac\.config\.[cm]?[jt]s$|\.[jt]sx$/

  async function reload(server: ViteDevServer) {
    try {
      state.project = await loadProject(state.project.root, state.options)
      state.error = undefined
      writeEnvTypes(state.project)
    } catch (error) {
      state.error = error instanceof Error ? error.message : String(error)
      server.config.logger.error(`[SaC] ${state.error}`)
    }
    const module = server.moduleGraph.getModuleById(resolved(PROJECT_ID))
    if (module) {
      server.moduleGraph.invalidateModule(module)
    }
    server.ws.send({ type: 'full-reload' })
  }

  return {
    name: 'screenshots-as-code',
    resolveId(id) {
      if (id === PROJECT_ID || id === ENTRY_ID) {
        return resolved(id)
      }
    },
    load(id) {
      if (id === resolved(ENTRY_ID)) {
        return [
          `import 'screenshots-as-code/studio'`,
          `import.meta.hot?.on('vite:afterUpdate', () => globalThis.__sacUpdates?.dispatchEvent(new Event('update')))`,
        ].join('\n')
      }
      if (id === resolved(PROJECT_ID)) {
        if (state.error !== undefined) {
          return `throw new Error(${JSON.stringify(state.error)})`
        }
        return projectModule(state.project)
      }
    },
    configureServer(server) {
      const { root } = state.project
      const inRoot = (file: string) => {
        const relative = path.relative(root, file)
        return !relative.startsWith('..') && !relative.split(path.sep).includes('node_modules')
      }
      const isCapture = (file: string) => path.relative(root, file).split(path.sep)[0] === CAPTURES_DIR
      const isMessages = (file: string) => path.relative(root, file).split(path.sep)[0] === MESSAGES_DIR

      const onStructure = (file: string) => {
        if (inRoot(file) && (isCapture(file) || isMessages(file) || structural.test(file.split(path.sep).join('/')))) {
          void reload(server)
        }
      }
      server.watcher.on('add', onStructure)
      server.watcher.on('unlink', onStructure)
      const onDirectory = (directory: string) => {
        const artworks = path.join(root, ARTWORKS_DIR)
        if (directory === artworks || path.dirname(directory) === artworks || isCapture(directory)) {
          void reload(server)
        }
      }
      server.watcher.on('addDir', onDirectory)
      server.watcher.on('unlinkDir', onDirectory)
      server.watcher.on('change', (file) => {
        if (state.project.dependencies.includes(file) || (state.error !== undefined && inRoot(file))) {
          void reload(server)
        } else if (inRoot(file) && isCapture(file)) {
          server.ws.send({ type: 'full-reload' })
        }
      })

      return () => {
        server.middlewares.use(async (request, response, next) => {
          const accept = request.headers.accept ?? ''
          if (request.method !== 'GET' || !accept.includes('text/html')) {
            return next()
          }
          try {
            const html = await server.transformIndexHtml(request.url ?? '/', HTML)
            response.statusCode = 200
            response.setHeader('Content-Type', 'text/html')
            response.end(html)
          } catch (error) {
            next(error)
          }
        })
      }
    },
  }
}
