import { mkdir } from 'node:fs/promises'
import path from 'node:path'
import { type Browser, chromium } from 'playwright'
import sharp from 'sharp'

import { type Manifest, type ManifestArtwork, type RenderApi, pointsOf } from 'ssac-core'
import { startServer } from './server'

export interface ExportFilter {
  locale?: string[]
  group?: string[]
  format?: string[]
  /** Image names. */
  only?: string[]
}

export interface ExportOptions extends ExportFilter {
  concurrency?: number
  /** Write to fastlane's folders, below the config's `fastlane` folder, instead of the config's `path`. */
  fastlane?: boolean
  onProgress?: (event: { done: number; total: number; output: string }) => void
}

export interface ExportResult {
  written: string[]
  errors: string[]
  /** Folders and files that weren't rendered, because they aren't named after a slot or an alias. */
  warnings: string[]
}

const matches = (values: string[] | undefined, value: string) => !values?.length || values.includes(value)

export function selectArtworks(manifest: Manifest, filter: ExportFilter): ManifestArtwork[] {
  return manifest.artworks.filter(
    (artwork) =>
      matches(filter.locale, artwork.locale) &&
      matches(filter.group, artwork.group) &&
      matches(filter.format, artwork.format.id) &&
      artwork.cells.some((cell) => matches(filter.only, cell.name)),
  )
}

async function launch(): Promise<Browser> {
  try {
    return await chromium.launch()
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error)
    if (message.includes("Executable doesn't exist")) {
      throw new Error('Chromium is not installed. Run: npx playwright install chromium')
    }
    throw error
  }
}

export async function exportArtworks(root: string, options: ExportOptions = {}): Promise<ExportResult> {
  const studio = await startServer(root, { port: 0, watch: false, fastlane: options.fastlane })
  const { project } = studio
  const artworks = selectArtworks(project.manifest, options)
  const total = artworks.reduce(
    (sum, artwork) => sum + artwork.cells.filter((cell) => matches(options.only, cell.name)).length,
    0,
  )
  const written: string[] = []
  const errors: string[] = []
  let browser: Browser | undefined

  try {
    browser = await launch()
    const queue = [...artworks]
    const work = async (launched: Browser) => {
      for (let artwork = queue.shift(); artwork; artwork = queue.shift()) {
        const { format } = artwork
        const context = await launched.newContext({
          viewport: pointsOf(format),
          deviceScaleFactor: format.pixelRatio,
          locale: artwork.locale,
        })
        try {
          const page = await context.newPage()
          const pageErrors: string[] = []
          page.on('pageerror', (error) => pageErrors.push(error.message))
          await page.goto(`${studio.url}render?id=${encodeURIComponent(artwork.id)}`, { waitUntil: 'networkidle' })
          await page.waitForFunction(() => '__ssac' in globalThis, undefined, { timeout: 30_000 })
          const problems = await page.evaluate(() => (globalThis as unknown as { __ssac: RenderApi }).__ssac.ready())
          const found = [...new Set([...problems, ...pageErrors])]
          if (found.length > 0) {
            errors.push(...found.map((problem) => `${artwork.id}: ${problem}`))
            continue
          }
          for (const [index, cell] of artwork.cells.entries()) {
            if (!matches(options.only, cell.name)) {
              continue
            }
            await page.evaluate(
              (cellIndex) => (globalThis as unknown as { __ssac: RenderApi }).__ssac.show(cellIndex),
              index,
            )
            const screenshot = await page.screenshot({ type: 'png', animations: 'disabled', caret: 'hide' })
            const image = sharp(screenshot)
            const { width, height } = await image.metadata()
            if (width !== format.pixels.width || height !== format.pixels.height) {
              errors.push(
                `${artwork.id}/${cell.name}: rendered ${width} × ${height}, ` +
                  `but ${format.name} is ${format.pixels.width} × ${format.pixels.height}.`,
              )
              continue
            }
            const output = path.resolve(project.root, cell.output)
            await mkdir(path.dirname(output), { recursive: true })
            await image.removeAlpha().png().toFile(output)
            written.push(output)
            options.onProgress?.({ done: written.length, total, output })
          }
        } catch (error) {
          errors.push(`${artwork.id}: ${error instanceof Error ? error.message : String(error)}`)
        } finally {
          await context.close()
        }
      }
    }
    const workers = Math.max(1, Math.min(options.concurrency ?? 4, artworks.length))
    await Promise.all(Array.from({ length: workers }, () => work(browser!)))
  } finally {
    await browser?.close()
    await studio.close()
  }
  return { written, errors, warnings: project.manifest.warnings }
}
