import { defineConfig } from 'screenshots-as-code'

export default defineConfig({
  locales: ['en-US', 'ko'],
  output: 'out',
  fastlane: { appStore: 'out/ios/fastlane', googlePlay: 'out/android/fastlane' },
  styles: ['styles.css'],
  sizes: {
    'AppStore-iPhone69': '1320x2868',
    'AppStore-iPad13': '2064x2752',
    'GooglePlay-Phone': '1080x2160',
    'GooglePlay-Tablet10': '1600x2560',
  },
})
