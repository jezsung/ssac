/** What the exporter calls on a rendered artwork's page, at `globalThis.__ssac`. */
export interface RenderApi {
  /** Resolves once every component, image and font is ready, with the problems found. */
  ready: () => Promise<string[]>
  /** Moves the image at an index of the row into the viewport. */
  show: (index: number) => Promise<void>
}

/** The module the plugin generates from the manifest, and the studio imports. */
export const PROJECT_MODULE = 'virtual:ssac/project'
