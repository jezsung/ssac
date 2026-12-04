import { defineConfig } from 'tsdown'

export default defineConfig([
  {
    entry: { index: 'src/index.ts', devices: 'src/devices.ts' },
    format: 'esm',
    platform: 'browser',
    dts: true,
    deps: { neverBundle: ['virtual:ssac/project'] },
  },
  {
    entry: { node: 'src/node.ts', cli: 'src/cli.ts' },
    format: 'esm',
    platform: 'node',
    dts: true,
    clean: false,
  },
])
