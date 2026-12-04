import { cac } from 'cac'
import path from 'node:path'

import { exportArtworks, selectArtworks } from './export'
import { initProject } from './init'
import { loadProject, writeEnvTypes } from './project'
import { startServer } from './server'

const cli = cac('screenshots-as-code')

const list = (value: unknown): string[] | undefined => {
  if (value === undefined) {
    return undefined
  }
  return [value].flat().flatMap((item) => String(item).split(','))
}

const filterOf = (options: Record<string, unknown>) => ({
  locale: list(options.locale),
  group: list(options.group),
  format: list(options.format),
  only: list(options.only),
})

function warn(warnings: string[]) {
  for (const warning of warnings) {
    console.warn(`  ! ${warning}`)
  }
}

const withFilters = (command: ReturnType<typeof cli.command>) =>
  command
    .option('--locale <locale>', 'Only these locales, comma-separated')
    .option('--group <group>', 'Only these groups')
    .option('--format <format>', 'Only these format ids')
    .option('--only <name>', 'Only the images with these names')
    .option('--fastlane', "Use fastlane's folders, below the config's fastlane folder")

async function run(action: () => Promise<void>) {
  try {
    await action()
  } catch (error) {
    console.error(`\nsac: ${error instanceof Error ? error.message : String(error)}`)
    process.exit(1)
  }
}

cli
  .command('[root]', 'Open the studio. Also: sac studio [root]')
  .alias('studio')
  .option('--port <port>', 'Port to listen on', { default: 5180 })
  .option('--host [host]', 'Expose the studio on the network')
  .option('--open', 'Open the studio in the browser')
  .action((root: string | undefined, options: { port: number; host?: string | boolean; open?: boolean }) =>
    run(async () => {
      const { url, project } = await startServer(root ?? '.', options)
      const count = project.manifest.artworks.reduce((sum, artwork) => sum + artwork.cells.length, 0)
      console.log(`\n  SaC  ${url}\n  ${count} images in ${project.manifest.locales.length} locales\n`)
      warn(project.manifest.warnings)
    }),
  )

withFilters(cli.command('export [root]', 'Render every image to its export path'))
  .option('--concurrency <count>', 'Pages rendered at once', { default: 4 })
  .action((root: string | undefined, options: Record<string, unknown>) =>
    run(async () => {
      const cwd = process.cwd()
      const { written, errors, warnings } = await exportArtworks(root ?? '.', {
        ...filterOf(options),
        fastlane: Boolean(options.fastlane),
        concurrency: Number(options.concurrency),
        onProgress: ({ done, total, output }) => {
          console.log(`  ${String(done).padStart(String(total).length)}/${total}  ${path.relative(cwd, output)}`)
        },
      })
      warn(warnings)
      for (const error of errors) {
        console.error(`  ✗ ${error}`)
      }
      console.log(`\n  Exported ${written.length} images${errors.length ? `, ${errors.length} failed` : ''}.\n`)
      if (errors.length > 0 || written.length === 0) {
        process.exit(1)
      }
    }),
  )

withFilters(cli.command('list [root]', 'Print every image and where it is exported')).action(
  (root: string | undefined, options: Record<string, unknown>) =>
    run(async () => {
      const project = await loadProject(root ?? '.', { fastlane: Boolean(options.fastlane) })
      writeEnvTypes(project)
      for (const artwork of selectArtworks(project.manifest, filterOf(options))) {
        const { width, height } = artwork.format.pixels
        console.log(`\n${artwork.id}  ${width} × ${height}`)
        for (const cell of artwork.cells) {
          console.log(`  ${cell.file}  →  ${cell.output}`)
        }
      }
      console.log()
      warn(project.manifest.warnings)
    }),
)

cli.command('init <folder>', 'Create a project in a new folder, from the template').action((folder: string) =>
  run(async () => {
    const root = initProject(folder)
    const manager = /^(pnpm|yarn|bun)\b/.exec(process.env.npm_config_user_agent ?? '')?.[1] ?? 'npm'
    const steps = [
      `cd ${JSON.stringify(path.relative(process.cwd(), root) || '.')}`,
      `${manager} install`,
      'npx playwright install chromium   # once, for exports',
      `${manager} run studio`,
    ]
    console.log(`\n  Created ${root}\n\n  Next:\n${steps.map((step) => `    ${step}`).join('\n')}\n`)
  }),
)

cli.help()
cli.parse()
