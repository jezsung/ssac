declare module 'virtual:sac/project' {
  export const manifest: import('sac-core').Manifest
  export const modules: Record<
    string,
    () => Promise<{ default: import('react').ComponentType<import('./context').ArtworkProps> }>
  >
  export const capturesBase: string
}
