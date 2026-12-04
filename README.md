# SaC

Screenshots as Code. The package is `screenshots-as-code`, and its command is `sac`.

Design App Store and Google Play artwork as React components: screenshots, product page headers, In-App Event images
and feature graphics. Each image is a file. The studio previews them all with hot reload, and one command exports
PNGs at the exact store sizes.

## Get started

```sh
npx screenshots-as-code init my-app   # copy the template project into a new folder
cd my-app
npm install
npx playwright install chromium   # once, for exports

npm run studio   # preview, at http://localhost:5180
npm run export   # write out/en-US/AppStore-iPhone69/01-welcome.png
```

To add SaC to an existing project instead, run `npm install -D screenshots-as-code react react-dom`, and add `sac.config.ts` and
an `artworks/` folder as below.

```ts
// sac.config.ts
import { defineConfig } from 'screenshots-as-code'

export default defineConfig({
  locales: ['en-US'],
})
```

A screenshot is a component:

```tsx
// artworks/AppStore-iPhone69/01-welcome.tsx
import type { ArtworkProps } from 'screenshots-as-code'
import { DeviceFrame, iPhone18ProMax } from 'screenshots-as-code/devices'

export default function Welcome({ capture }: ArtworkProps) {
  return (
    <>
      <h1 style={{ position: 'absolute', inset: '10cqw 8cqw auto', fontSize: '10cqw' }}>Your title goes here</h1>
      <DeviceFrame
        device={iPhone18ProMax}
        src={capture()}
        style={{ position: 'absolute', left: '11cqw', top: '44cqh', width: '78cqw' }}
      />
    </>
  )
}
```

`capture()` is the app's screen capture for that image and locale: `captures/en-US/AppStore-iPhone69/welcome.png`.

## Project layout

```
sac.config.ts
sac-env.d.ts                      generated: types `locale` and `messages`. Commit it.
artworks/                          only slots and aliases
  _panorama.tsx                    optional backdrop across each screenshot row
  AppStore-iPhone69/               a screenshot slot: one screenshot per file
    _background.tsx                optional backdrop behind each screenshot
    01-today.tsx
    02-forecast.tsx
  GooglePlay-FeatureGraphic.tsx    a single-image slot is a file
  AppStore-InAppEventCard/         a named-image slot: one image per file
    launch.tsx
captures/                          mirrors artworks/, below each locale
  en-US/AppStore-iPhone69/today.png
  ko/AppStore-iPhone69/today.png
messages/                          optional: one file of text per locale
  en-US.json
  ko.json
components/                        everything else is yours
```

- The folder or file name picks the [slot](#slots), and so the size. There is nothing to configure per folder.
- `01-today.tsx` is the image `today`. The number only sets the order.
- Every image is rendered once per locale.
- Names starting with `_` or `.` are skipped. Any other name that isn't a slot or an [alias](#aliases) is reported
  as a warning, with the closest slot name.

## Commands

| Command             | What it does                                                 |
| ------------------- | ------------------------------------------------------------ |
| `sac studio [root]` | Opens the studio. `sac` alone does the same.                 |
| `sac export [root]` | Renders every image in headless Chromium and writes its PNG. |
| `sac list [root]`   | Prints every image and where it would be exported.           |
| `sac init <folder>` | Creates a project in a new folder, from the template.        |

`root` is the folder with `sac.config.ts`: the current folder by default.

| Option                                      | Commands         | Effect                                             |
| ------------------------------------------- | ---------------- | -------------------------------------------------- |
| `--port <port>`, `--host [host]`, `--open`  | `studio`         | The port (5180), network access, open browser      |
| `--locale`, `--group`, `--format`, `--only` | `export`, `list` | Narrow the run. Each takes a comma-separated list. |
| `--fastlane`                                | `export`, `list` | Use [fastlane's folders](#fastlane)                |
| `--concurrency <count>`                     | `export`         | Pages rendered at once. 4 by default.              |

`--group` is a folder or file in `artworks/`, `--format` a slot name, and `--only` an image name.

`export` exits with an error when a component throws, a capture is missing, a rendered image isn't the slot's exact
size, or two images share a path. PNGs have no alpha channel. Stale files from earlier exports are not deleted.

### The studio

The studio shows every row at once. Pick a locale and a folder, zoom, and toggle the guides, which outline the seams
between screenshots and the area the App Store never crops. Edits hot reload, and new files appear on their own.
"Open" shows one row alone, as the export renders it. The view's settings are kept in the URL.

## Writing artwork

Every file default-exports a React component, which takes `ArtworkProps`. Name the function: an anonymous one
reloads the studio on each edit instead of hot reloading.

| Prop             | Value                                                              |
| ---------------- | ------------------------------------------------------------------ |
| `locale`         | The locale, typed as the config's locales.                         |
| `format`         | The slot: `id`, `name`, `store`, `device`, `pixels`, `pixelRatio`. |
| `group`, `name`  | The folder or file in `artworks/`, and the image's name.           |
| `index`, `count` | The position in the row, and the row's length.                     |
| `direction`      | `ltr` or `rtl`.                                                    |
| `messages`       | The locale's [messages](#messages), typed as the first locale's.   |
| `capture(name?)` | The URL of a [capture](#captures). With no name, the image's own.  |

Components further down read the same props with `useArtwork()`.

`locale` and `messages` are typed by `sac-env.d.ts`, which every command regenerates beside the config. Include it
in your `tsconfig.json`.

### Layout

- One CSS pixel is one point. The export multiplies by the slot's pixel ratio.
- Each image is a positioned box and a size container. Lay it out with `position: absolute` and container units:
  `50cqw` is half the image's width in every slot.
- Content that overflows a screenshot bleeds into its neighbours, so a device can cross a seam. Later screenshots
  paint over earlier ones, and the row clips at its outer edges.
- A right-to-left locale lays the row out from right to left.

To adapt in CSS, each image carries `data-format`, `data-store` (`app-store` or `google-play`), `data-device`
(`phone`, `tablet` or `foldable`) and `data-orientation`, and the row carries `lang` and `dir`:

```css
[data-device='tablet'] h1 {
  font-size: 6cqw;
}
:lang(ko) h1 {
  word-break: keep-all;
}
```

In components, compare `format.id`, which is typed as the slot names: `format.id === 'AppStore-iPad13'`.

Load fonts and shared rules with the config's `styles`.

### Captures

`captures/` mirrors `artworks/`, with the locale in front:

```
artworks/AppStore-iPhone69/01-today.tsx   capture()           captures/ko/AppStore-iPhone69/today.png
                                          capture('detail')   captures/ko/AppStore-iPhone69/detail.png
artworks/GooglePlay-FeatureGraphic.tsx    capture()           captures/ko/GooglePlay-FeatureGraphic.png
```

- Captures are `.png`, `.jpg`, `.jpeg`, `.webp` or `.avif`.
- There is no fallback: every locale needs its own captures, and a missing one fails the export.
- Capture names have no number, so reordering screenshots doesn't touch them.
- SaC warns about a capture in an unknown locale or folder, and one that some locales have and others lack.

### Messages

Put each locale's text in `messages/<locale>.json`, as strings nested in objects:

```json
{
  "screenshots": {
    "today": { "title": "Know the tide before you go", "subtitle": "High and low water at a glance" }
  },
  "featureGraphic": { "tagline": "Tides, made simple" }
}
```

```tsx
export default function Today({ messages }: ArtworkProps) {
  return <h1>{messages.screenshots.today.title}</h1>
}
```

The keys are yours: SaC doesn't read any of them.

- `messages` holds the image's locale's file, typed from the first locale's, so keys autocomplete and a typo is a
  type error.
- There is no fallback: reading a message the locale doesn't have fails the export for that image.
- SaC warns about a locale with no file, a message the first locale has and another lacks, and one that only
  another locale has.
- Values are plain strings: there are no plurals or placeholders.
- The folder is optional. Without it, `messages` is empty, and any i18n library works in its place.

### Backgrounds

| File              | Rendered                                          | Use it for                                  |
| ----------------- | ------------------------------------------------- | ------------------------------------------- |
| `_panorama.tsx`   | Once across the whole row                         | A backdrop that runs across the screenshots |
| `_background.tsx` | Once per screenshot, clipped to it, over panorama | A backdrop per screenshot, by `index`       |

Put either in `artworks/` to share it with every screenshot folder, or in a folder to override the shared one. Only
screenshot rows have a panorama. Single and named images use only their own folder's `_background.tsx`.

```tsx
// artworks/_panorama.tsx
export default function Panorama() {
  return <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(90deg, #dcecff, #fff0d9)' }} />
}
```

In a panorama, `100cqw` is the whole row, so one screenshot is `calc(100cqw / count)` wide. Its `name` is `panorama`
and its `index` 0.

## Slots

| Slot                         | Default size | Kind                | Other sizes          |
| ---------------------------- | ------------ | ------------------- | -------------------- |
| `AppStore-iPhone69`          | 1320×2868    | Screenshots         | 1290×2796, 1260×2736 |
| `AppStore-iPhone65`          | 1284×2778    | Screenshots         | 1242×2688            |
| `AppStore-iPhone63`          | 1206×2622    | Screenshots         | 1179×2556            |
| `AppStore-iPad13`            | 2064×2752    | Screenshots         | 2048×2732            |
| `AppStore-iPhoneDuoOuter`    | 1398×2034    | Screenshots         |                      |
| `AppStore-iPhoneDuoInner`    | 2007×2853    | Screenshots         |                      |
| `AppStore-ProductPageHeader` | 3840×1646    | One image           |                      |
| `AppStore-SearchResults`     | 3840×2560    | One image           |                      |
| `AppStore-Universal`         | 5244×2950    | One image           |                      |
| `AppStore-InAppEventCard`    | 3840×2160    | One image per event |                      |
| `AppStore-InAppEventDetails` | 2160×3840    | One image per event |                      |
| `GooglePlay-Phone`           | 1080×2160    | Screenshots         | 320–3840 per side    |
| `GooglePlay-Tablet7`         | 1200×1920    | Screenshots         | 320–3840 per side    |
| `GooglePlay-Tablet10`        | 1600×2560    | Screenshots         | 1080–7680 per side   |
| `GooglePlay-FeatureGraphic`  | 1024×500     | One image           |                      |

Add `-Landscape` to a screenshot slot to turn it on its side: `AppStore-iPad13-Landscape`.

### Sizes

To render a slot at another size, set `sizes`, in portrait:

```ts
sizes: { 'AppStore-iPhone69': '1290x2796', 'GooglePlay-Tablet7': '1080x1920' }
```

App Store slots take only the sizes listed above. Google Play slots take any size in their range whose long side is
at most twice the short.

### Aliases

A folder is one slot. To render one design in several, name a folder of your own:

```ts
aliases: {
  Phone: ['AppStore-iPhone69', 'GooglePlay-Phone'],
  Tablet: ['AppStore-iPad13', 'GooglePlay-Tablet10'],
}
```

`artworks/Phone/01-today.tsx` is then both an iPhone and an Android phone screenshot, with one set of captures in
`captures/<locale>/Phone/`. An alias can't have a slot's name, and its slots must all be the same kind.

## Export paths

By default, images go below `output` (`out`):

```
out/ko/AppStore-iPhone69/01-today.png       screenshots     {locale}/{slot}/{number}-{name}.png
out/ko/GooglePlay-FeatureGraphic.png        single images   {locale}/{slot}.png
out/ko/AppStore-InAppEventCard/launch.png   named images    {locale}/{slot}/{name}.png
```

Set `path` to a template, or to a function for full control:

```ts
path: '{store}/{storeLocale}/{slot}/{number}-{name}.png'

path: (image) =>
  image.kind === 'screenshot'
    ? `${image.storeLocale}/${image.slot}/${image.number}.png`
    : `${image.storeLocale}/assets/${image.name}.png`
```

| Placeholder     | Value                                                                 |
| --------------- | --------------------------------------------------------------------- |
| `{locale}`      | The locale, as the config writes it.                                  |
| `{storeLocale}` | The store's code for it: `ko` is `ko-KR` on Google Play.              |
| `{store}`       | `appStore` or `googlePlay`.                                           |
| `{slot}`        | The slot, such as `AppStore-iPhone69`.                                |
| `{group}`       | The folder or file in `artworks/`: the slot, or an alias.             |
| `{number}`      | The position in the row, from `01`. `01` for single and named images. |
| `{name}`        | The image's name. A single image's name is its slot.                  |

The function also receives `index`, `kind` (`screenshot` or `asset`) and `named`. A path is relative to `output` and
ends with `.png`.

### fastlane

`sac export --fastlane` ignores `output` and `path`, and writes the layout that fastlane's `deliver` and `supply`
upload from, below the config's `fastlane` folder:

```ts
fastlane: { appStore: '../ios/fastlane', googlePlay: '../android/fastlane' }
```

```
../ios/fastlane/screenshots/ko/iPhone 6.9-inch_01_today.png
../ios/fastlane/creative_assets/ko/productPageHeader.png
../android/fastlane/metadata/android/ko-KR/images/phoneScreenshots/01_today.png
../android/fastlane/metadata/android/ko-KR/images/featureGraphic.png
```

`deliver` doesn't upload `creative_assets/` yet. `sac list --fastlane` shows the paths without exporting.

## Config

| Option         | Value                                                                                 | Default    |
| -------------- | ------------------------------------------------------------------------------------- | ---------- |
| `locales`      | Required. Every image is rendered once per locale.                                    |            |
| `output`       | Where images go, relative to the config.                                              | `out`      |
| `path`         | Each image's path below `output`. See [Export paths](#export-paths).                  |            |
| `fastlane`     | The folder for `--fastlane`: one folder, or `{ appStore, googlePlay }`.               | `fastlane` |
| `styles`       | Stylesheets loaded with every image, relative to the config.                          |            |
| `sizes`        | Sizes for slots. See [Sizes](#sizes).                                                 |            |
| `aliases`      | Folder names that render in several slots. See [Aliases](#aliases).                   |            |
| `storeLocales` | `{ appStore: { ko: 'ko' }, googlePlay: { ... } }`, to rename a locale's store folder. |            |
| `vite`         | Extra Vite config, such as plugins.                                                   |            |

## Device frames

`screenshots-as-code/devices` draws a device around a capture, flat or tilted in 3D. Frames are drawn in code, with no image assets.

```tsx
import { DeviceFrame, iPhone18Pro, silver, tiltedRight } from 'screenshots-as-code/devices'

;<DeviceFrame
  device={iPhone18Pro}
  pose={tiltedRight}
  finish={silver}
  shadow={{ color: 'rgba(0, 0, 0, 0.25)', y: 24, blur: 48 }}
  statusBar
  src={capture()}
  style={{ width: '78cqw' }}
/>
```

`DeviceFrame` sizes itself like an image: give it a width, and its height follows. It takes every `div` prop.

| Prop          | Value                                                                                          |
| ------------- | ---------------------------------------------------------------------------------------------- |
| `device`      | A device, below, or any object that satisfies `DeviceSpec`.                                    |
| `src`         | An image that covers the screen.                                                               |
| `children`    | Instead of `src`: content laid out at the device's logical screen size.                        |
| `pose`        | `{ yaw, pitch, roll, perspective }`, or `flat`, `tiltedLeft`, `tiltedRight`.                   |
| `orientation` | `portrait` (default), `landscapeLeft` or `landscapeRight`: the side the top edge turns to.     |
| `finish`      | `black` (default), `silver`, `gold`, `porcelain`, or `{ frame: '#RRGGBB', glass: '#RRGGBB' }`. |
| `statusBar`   | `true`, or `{ time, color, fontFamily }`.                                                      |
| `shadow`      | `{ color, x, y, blur }`, in the device's points. It doesn't affect layout.                     |

| Pose          | Effect                                                                     |
| ------------- | -------------------------------------------------------------------------- |
| `yaw`         | Turns around the vertical axis. Positive shows the left side. -90 to 90.   |
| `pitch`       | Leans around the horizontal axis. Positive leans the top away. -90 to 90.  |
| `roll`        | Rotates on the page, clockwise. Applied after yaw and pitch.               |
| `perspective` | How strongly far edges shrink. 0 is a parallel projection. 0.3 by default. |

Devices: `iPhone18Pro`, `iPhone18ProMax`, `iPadPro13M5`, `iPhoneDuoOuter`, `iPhoneDuoInner`, `pixel10Pro`,
`pixel10ProXL`, `pixelTablet`, `galaxyS26Ultra` and `galaxyTabS12Ultra`. The two Android tablets sit naturally in
`landscapeLeft`.

To draw a frame yourself, `frameGeometry(device, pose, orientation)` returns the projected faces, the outline and
the screen's `matrix3d` transform.

## From Node

```ts
import { exportArtworks, initProject, loadProject, startServer } from 'screenshots-as-code/node'

const { written, errors, warnings } = await exportArtworks('.', { locale: ['ko'], fastlane: true })
```

`exportArtworks` takes the CLI's options: `locale`, `group`, `format`, `only`, `fastlane`, `concurrency` and
`onProgress`.

## Contributing

| Package                                               | What it is                                                                                                                                                                |
| ----------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [`screenshots-as-code`](packages/screenshots-as-code) | The published package. Its entry points re-export the private packages below, bundled.                                                                                    |
| [`sac-core`](packages/core)                           | Private. Slots, config, manifest, export paths and captures. No DOM, no Node, no React.                                                                                   |
| [`sac-studio`](packages/studio)                       | Private. The studio and `useArtwork`, in the browser: React, TanStack Router, Tailwind (prefixed `ss:`) and shadcn/ui, built with Vite into `screenshots-as-code/studio`. |
| [`sac-node`](packages/node)                           | Private. The CLI, dev server, exporter and project loader, in Node. Published as `screenshots-as-code/node` and the `sac` command.                                        |
| [`sac-devices`](packages/devices)                     | Private. The device frames, published as `screenshots-as-code/devices`.                                                                                                   |

Each private package has its own tsconfig, so `core` can't use browser or Node APIs, `studio` can't use Node's, and
`node` can't use the browser's.

```sh
pnpm install
pnpm build                                             # build screenshots-as-code
pnpm exec playwright install chromium-headless-shell   # once, for exports

pnpm --filter example-basic studio                     # the studio, on the example
pnpm --filter example-basic export                     # PNGs into examples/basic/out
pnpm --filter example-devices-playground dev           # try the device frames
pnpm --filter sac-template studio                     # the project that `sac init` copies, in template/

pnpm dev          # rebuild screenshots-as-code on change
pnpm test
pnpm typecheck
```

The examples import `screenshots-as-code`'s built `dist/`, so run `pnpm build` or `pnpm dev` after changing a package.

## License

[MIT](LICENSE)
