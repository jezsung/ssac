declare module 'virtual:ssac/project' {
  export const manifest: import('ssac-core').Manifest
  export const modules: Record<
    string,
    () => Promise<{ default: import('react').ComponentType<import('./context').ArtworkProps> }>
  >
  export const capturesBase: string
}
