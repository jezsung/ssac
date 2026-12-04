import react from '@vitejs/plugin-react'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { type InlineConfig, type UserConfig, type ViteDevServer, createServer, mergeConfig } from 'vite'

import { type PluginState, sacPlugin } from './plugin'
import { type Project, loadProject, writeEnvTypes } from './project'

export interface ServerOptions {
  port?: number
  host?: string | boolean
  open?: boolean
  /** Watch files and hot reload. Off for exports. */
  watch?: boolean
  /** Compute export paths in fastlane's layout. */
  fastlane?: boolean
}

export interface StudioServer {
  server: ViteDevServer
  url: string
  /** The project as last loaded. It changes when the server reloads it. */
  readonly project: Project
  close: () => Promise<void>
}

export async function startServer(root: string, options: ServerOptions = {}): Promise<StudioServer> {
  const loadOptions = { fastlane: options.fastlane }
  const state: PluginState = { project: await loadProject(root, loadOptions), options: loadOptions }
  writeEnvTypes(state.project)
  const { watch = true } = options
  const packageRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

  const base: InlineConfig = {
    configFile: false,
    root: state.project.root,
    appType: 'custom',
    clearScreen: false,
    plugins: [react(), sacPlugin(state)],
    resolve: { dedupe: ['react', 'react-dom'] },
    optimizeDeps: {
      entries: ['**/*.{tsx,jsx}'],
      include: ['react', 'react/jsx-runtime', 'react/jsx-dev-runtime', 'react-dom', 'react-dom/client'],
      exclude: ['screenshots-as-code'],
    },
    server: {
      port: options.port ?? 5180,
      host: options.host,
      open: options.open,
      hmr: watch,
      watch: watch ? undefined : null,
      fs: { allow: [state.project.root, packageRoot] },
    },
  }
  const server = await createServer(mergeConfig(base, (state.project.config.vite ?? {}) as UserConfig))
  await server.listen()
  const url = server.resolvedUrls?.local[0]
  if (!url) {
    await server.close()
    throw new Error('The dev server did not report a local URL.')
  }
  return {
    server,
    url,
    get project() {
      return state.project
    },
    close: () => server.close(),
  }
}
