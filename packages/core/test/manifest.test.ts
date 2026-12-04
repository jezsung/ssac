import { describe, expect, it } from 'vitest'

import { checkCaptures, resolveCapture } from '../src/captures'
import type { Config } from '../src/config'
import { pointsOf, resolveSlot, slotNames } from '../src/format'
import { directionOf, storeLocaleOf } from '../src/locale'
import {
  type GroupSource,
  type TopEntry,
  buildManifest,
  parseImageFile,
  resolveGroups,
  sortImageFiles,
} from '../src/manifest'

const screens = ['_background.tsx', '10-last.tsx', '02-second.tsx', '01-first.tsx', 'notes.md', 'helper.ts']

function manifestOf(config: Config, entries: TopEntry[], options: { fastlane?: boolean } = {}) {
  const { groups, warnings } = resolveGroups(config, entries)
  return buildManifest(config, groups, [], warnings, options)
}

describe('slots', () => {
  it('have whole points at their default size', () => {
    for (const name of slotNames) {
      const { width, height } = pointsOf(resolveSlot(name))
      expect(Number.isInteger(width) && Number.isInteger(height), name).toBe(true)
    }
  })

  it('turn on their side', () => {
    const format = resolveSlot('AppStore-iPad13-Landscape')
    expect(format.pixels).toEqual({ width: 2752, height: 2064 })
    expect(format.id).toBe('AppStore-iPad13-Landscape')
  })

  it("take only Apple's accepted sizes on the App Store", () => {
    expect(resolveSlot('AppStore-iPhone69', '1290x2796').pixelRatio).toBe(3)
    expect(() => resolveSlot('AppStore-iPhone69', '1000x2000')).toThrow(/takes 1320x2868, 1290x2796, 1260x2736/)
  })

  it("take any size in Play's range, at a pixel ratio that gives whole points", () => {
    const format = resolveSlot('GooglePlay-Tablet7', '1080x1920')
    expect(format.pixels).toEqual({ width: 1080, height: 1920 })
    expect(Number.isInteger(pointsOf(format).width) && Number.isInteger(pointsOf(format).height)).toBe(true)
    expect(() => resolveSlot('GooglePlay-Phone', '1000x2400')).toThrow(/twice the short side/)
    expect(() => resolveSlot('GooglePlay-Tablet10', '800x1280')).toThrow(/between 1080 and 7680/)
  })
})

describe('locales', () => {
  it('map to store codes', () => {
    expect(storeLocaleOf('en', 'appStore')).toBe('en-US')
    expect(storeLocaleOf('ko', 'appStore')).toBe('ko')
    expect(storeLocaleOf('ko', 'googlePlay')).toBe('ko-KR')
    expect(storeLocaleOf('es-MX', 'googlePlay')).toBe('es-419')
    expect(storeLocaleOf('zh-Hant', 'appStore')).toBe('zh-Hant')
    expect(storeLocaleOf('de-CH', 'appStore')).toBe('de-DE')
    expect(storeLocaleOf('ko', 'appStore', { appStore: { ko: 'ko-KR' } })).toBe('ko-KR')
  })

  it('know right-to-left languages', () => {
    expect(directionOf('ar-SA')).toBe('rtl')
    expect(directionOf('en-US')).toBe('ltr')
  })
})

describe('image files', () => {
  it('parse a number and a name', () => {
    expect(parseImageFile('01-turnips.tsx')).toEqual({ order: 1, name: 'turnips' })
    expect(parseImageFile('feature.tsx')).toEqual({ order: null, name: 'feature' })
    expect(parseImageFile('_background.tsx')).toBeNull()
    expect(parseImageFile('helper.ts')).toBeNull()
  })

  it('sort by number, then unnumbered by name', () => {
    expect(sortImageFiles(['b.tsx', '10-x.tsx', '2-y.tsx', 'a.tsx']).map((image) => image.name)).toEqual([
      'y',
      'x',
      'a',
      'b',
    ])
  })
})

describe('groups', () => {
  it('render a folder named after a slot as one row per locale', () => {
    const manifest = manifestOf({ locales: ['en-US', 'ko'] }, [{ name: 'AppStore-iPhone69', files: screens }])
    expect(manifest.artworks.map((artwork) => artwork.id)).toEqual(['AppStore-iPhone69/en-US', 'AppStore-iPhone69/ko'])
    const [row] = manifest.artworks
    expect(row!.cells.map((cell) => cell.name)).toEqual(['first', 'second', 'last'])
    expect(row!.cells[2]!.output).toBe('out/en-US/AppStore-iPhone69/03-last.png')
    expect(row!.cells[0]!.file).toBe('artworks/AppStore-iPhone69/01-first.tsx')
    expect(row!.background).toBe('artworks/AppStore-iPhone69/_background.tsx')
  })

  it('give screenshot folders the shared background and panorama, unless they have their own', () => {
    const { groups, warnings } = resolveGroups({ locales: ['en-US'] }, [
      { name: '_background.tsx' },
      { name: '_panorama.tsx' },
      { name: 'AppStore-iPhone69', files: ['01-a.tsx'] },
      { name: 'AppStore-iPad13', files: ['01-a.tsx', '_background.tsx', '_panorama.tsx'] },
      { name: 'AppStore-InAppEventCard', files: ['launch.tsx', '_panorama.tsx'] },
      { name: 'GooglePlay-FeatureGraphic.tsx' },
    ])
    expect(groups.map((group) => [group.name, group.background, group.panorama])).toEqual([
      ['AppStore-iPhone69', 'artworks/_background.tsx', 'artworks/_panorama.tsx'],
      ['AppStore-iPad13', 'artworks/AppStore-iPad13/_background.tsx', 'artworks/AppStore-iPad13/_panorama.tsx'],
      ['AppStore-InAppEventCard', undefined, undefined],
      ['GooglePlay-FeatureGraphic', undefined, undefined],
    ])
    expect(warnings).toEqual([expect.stringMatching(/InAppEventCard\/_panorama.tsx isn't rendered/)])
  })

  it('render an alias in each of its slots', () => {
    const config: Config = {
      locales: ['ko'],
      aliases: { Phone: ['AppStore-iPhone69', 'GooglePlay-Phone'] },
    }
    const manifest = manifestOf(config, [{ name: 'Phone', files: screens }])
    expect(manifest.artworks.map((artwork) => artwork.id)).toEqual([
      'Phone/AppStore-iPhone69/ko',
      'Phone/GooglePlay-Phone/ko',
    ])
    expect(manifest.artworks.map((artwork) => artwork.cells[0]!.output)).toEqual([
      'out/ko/AppStore-iPhone69/01-first.png',
      'out/ko/GooglePlay-Phone/01-first.png',
    ])
  })

  it('apply sizes from the config', () => {
    const config: Config = { locales: ['en-US'], sizes: { 'GooglePlay-Tablet7': '1080x1920' } }
    const manifest = manifestOf(config, [{ name: 'GooglePlay-Tablet7-Landscape', files: ['a.tsx'] }])
    expect(manifest.artworks[0]!.format.pixels).toEqual({ width: 1920, height: 1080 })
  })

  it('render a file named after a single-image slot once per locale', () => {
    const manifest = manifestOf({ locales: ['en-US'] }, [{ name: 'GooglePlay-FeatureGraphic.tsx' }])
    expect(manifest.artworks).toHaveLength(1)
    expect(manifest.artworks[0]!.cells[0]).toMatchObject({
      file: 'artworks/GooglePlay-FeatureGraphic.tsx',
      output: 'out/en-US/GooglePlay-FeatureGraphic.png',
    })
  })

  it('render each file of a named-asset folder on its own', () => {
    const manifest = manifestOf({ locales: ['en-US'] }, [
      { name: 'AppStore-InAppEventCard', files: ['launch.tsx', 'summer.tsx'] },
    ])
    expect(manifest.artworks.map((artwork) => artwork.id)).toEqual([
      'AppStore-InAppEventCard/en-US/launch',
      'AppStore-InAppEventCard/en-US/summer',
    ])
  })

  it('skip names starting with _, and warn about every other name that is not a slot', () => {
    const { groups, warnings } = resolveGroups({ locales: ['en-US'] }, [
      { name: '_drafts', files: ['a.tsx'] },
      { name: '_Shared.tsx' },
      { name: 'README.md' },
      { name: 'GooglePlay-Tabelt7', files: ['01-a.tsx'] },
      { name: 'FeatureGraphic.tsx' },
      { name: 'components', files: ['Caption.tsx'] },
    ])
    expect(groups).toEqual([])
    expect(warnings).toEqual([
      expect.stringMatching(/^artworks\/GooglePlay-Tabelt7 .*Did you mean GooglePlay-Tablet7\?/),
      expect.stringMatching(/^artworks\/FeatureGraphic.tsx .*Did you mean GooglePlay-FeatureGraphic\?/),
      expect.stringMatching(/^artworks\/components .*Move components out/),
    ])
  })

  it('reject a folder for a single-image slot, and a file for a screenshot slot', () => {
    expect(() =>
      resolveGroups({ locales: ['en-US'] }, [{ name: 'GooglePlay-FeatureGraphic', files: ['a.tsx'] }]),
    ).toThrow(/Make it a file/)
    expect(() => resolveGroups({ locales: ['en-US'] }, [{ name: 'AppStore-iPad13.tsx' }])).toThrow(/Make it a folder/)
  })

  it('reject bad aliases', () => {
    const entries = [{ name: 'Mixed', files: ['a.tsx'] }]
    const resolve = (aliases: Config['aliases']) => resolveGroups({ locales: ['en-US'], aliases }, entries)
    expect(() => resolve({ Mixed: ['AppStore-iPad13', 'AppStore-InAppEventCard'] })).toThrow(/mixes screenshot/)
    expect(() => resolve({ Mixed: ['GooglePlay-Phnoe' as never] })).toThrow(/Did you mean GooglePlay-Phone\?/)
    expect(() => resolve({ 'AppStore-iPad13': ['AppStore-iPad13'] })).toThrow(/name of a slot/)
  })

  it('fail when two images share a path', () => {
    const config: Config = { locales: ['en-US'], aliases: { Twice: ['GooglePlay-Phone', 'GooglePlay-Phone'] } }
    expect(() => manifestOf(config, [{ name: 'Twice', files: ['a.tsx'] }])).toThrow(/twice/)
  })

  it('need a locale', () => {
    expect(() => manifestOf({ locales: [] }, [])).toThrow(/at least one locale/)
  })
})

describe('export paths', () => {
  const entries: TopEntry[] = [
    { name: 'AppStore-iPhone69', files: ['01-today.tsx'] },
    { name: 'GooglePlay-Tablet7', files: ['01-today.tsx', '02-map.tsx'] },
    { name: 'GooglePlay-FeatureGraphic.tsx' },
    { name: 'AppStore-InAppEventCard', files: ['launch.tsx'] },
  ]
  const outputs = (config: Config, options?: { fastlane?: boolean }) =>
    manifestOf(config, entries, options).artworks.flatMap((artwork) => artwork.cells.map((cell) => cell.output))

  it('default to locale and slot folders', () => {
    expect(outputs({ locales: ['ko'] })).toEqual([
      'out/ko/AppStore-iPhone69/01-today.png',
      'out/ko/GooglePlay-Tablet7/01-today.png',
      'out/ko/GooglePlay-Tablet7/02-map.png',
      'out/ko/GooglePlay-FeatureGraphic.png',
      'out/ko/AppStore-InAppEventCard/launch.png',
    ])
  })

  it('follow a template', () => {
    expect(
      outputs({ locales: ['ko'], output: 'build', path: '{store}/{storeLocale}/{slot}-{number}-{name}.png' }),
    ).toEqual([
      'build/appStore/ko/AppStore-iPhone69-01-today.png',
      'build/googlePlay/ko-KR/GooglePlay-Tablet7-01-today.png',
      'build/googlePlay/ko-KR/GooglePlay-Tablet7-02-map.png',
      'build/googlePlay/ko-KR/GooglePlay-FeatureGraphic-01-GooglePlay-FeatureGraphic.png',
      'build/appStore/ko/AppStore-InAppEventCard-01-launch.png',
    ])
    expect(() => outputs({ locales: ['ko'], path: '{device}/{name}.png' })).toThrow(/Unknown placeholder \{device\}/)
  })

  it('follow a function', () => {
    const config: Config = {
      locales: ['ko'],
      path: (image) =>
        image.kind === 'screenshot' ? `shots/${image.slot}_${image.number}.png` : `art/${image.name}.png`,
    }
    expect(outputs(config)).toEqual([
      'out/shots/AppStore-iPhone69_01.png',
      'out/shots/GooglePlay-Tablet7_01.png',
      'out/shots/GooglePlay-Tablet7_02.png',
      'out/art/GooglePlay-FeatureGraphic.png',
      'out/art/launch.png',
    ])
    expect(() => outputs({ locales: ['ko'], path: () => 'no-extension' })).toThrow(/end with .png/)
    expect(() => outputs({ locales: ['ko'], path: () => 'same.png' })).toThrow(/both export to/)
  })

  it("follow fastlane's layout with --fastlane, ignoring the path", () => {
    const config: Config = {
      locales: ['ko'],
      path: '{name}.png',
      fastlane: { appStore: '../ios/fastlane', googlePlay: '../android/fastlane' },
    }
    expect(outputs(config, { fastlane: true })).toEqual([
      '../ios/fastlane/screenshots/ko/iPhone 6.9-inch_01_today.png',
      '../android/fastlane/metadata/android/ko-KR/images/sevenInchScreenshots/01_today.png',
      '../android/fastlane/metadata/android/ko-KR/images/sevenInchScreenshots/02_map.png',
      '../android/fastlane/metadata/android/ko-KR/images/featureGraphic.png',
      '../ios/fastlane/creative_assets/ko/inAppEventCard/launch.png',
    ])
    expect(outputs({ locales: ['en-US'] }, { fastlane: true })[0]).toBe(
      'fastlane/screenshots/en-US/iPhone 6.9-inch_01_today.png',
    )
  })
})

describe('captures', () => {
  const groups: GroupSource[] = [
    { name: 'AppStore-iPhone69', directory: 'artworks/AppStore-iPhone69', formats: [], files: ['01-today.tsx'] },
    { name: 'GooglePlay-FeatureGraphic', directory: 'artworks', formats: [], files: ['GooglePlay-FeatureGraphic.tsx'] },
  ]

  it('mirror the artwork folder below the locale', () => {
    const captures = [
      'ko/AppStore-iPhone69/today.png',
      'ko/AppStore-iPhone69/detail.jpg',
      'ko/GooglePlay-FeatureGraphic.png',
    ]
    const phone = { locale: 'ko', captureDir: 'AppStore-iPhone69' }
    expect(resolveCapture('today', phone, captures)).toBe('ko/AppStore-iPhone69/today.png')
    expect(resolveCapture('detail', phone, captures)).toBe('ko/AppStore-iPhone69/detail.jpg')
    expect(resolveCapture('today', { locale: 'en-US', captureDir: 'AppStore-iPhone69' }, captures)).toBeUndefined()
    expect(resolveCapture('GooglePlay-FeatureGraphic', { locale: 'ko', captureDir: '' }, captures)).toBe(
      'ko/GooglePlay-FeatureGraphic.png',
    )
  })

  it('pass when every locale has the same mirrored captures', () => {
    const captures = ['en-US/AppStore-iPhone69/today.png', 'ko/AppStore-iPhone69/today.png']
    expect(checkCaptures(['en-US', 'ko'], groups, captures)).toEqual([])
  })

  it('report captures outside the mirror, and captures a locale is missing', () => {
    const warnings = checkCaptures(['en-US', 'ko'], groups, [
      'today.png',
      'fr/AppStore-iPhone69/today.png',
      'en-US/AppStore-iPhone96/today.png',
      'en-US/AppStore-iPhone69/deep/today.png',
      'en-US/AppStore-iPhone69/today.png',
      'en-US/AppStore-iPhone69/.DS_Store',
    ])
    expect(warnings).toEqual([
      expect.stringMatching(/^captures\/today.png isn't in a locale's folder/),
      expect.stringMatching(/^captures\/fr\/ isn't a locale/),
      expect.stringMatching(/^captures\/en-US\/AppStore-iPhone96\/today.png doesn't mirror/),
      expect.stringMatching(/^captures\/en-US\/AppStore-iPhone69\/deep\/today.png doesn't mirror/),
      'captures/ko/AppStore-iPhone69/today is missing. en-US has it.',
    ])
  })
})
