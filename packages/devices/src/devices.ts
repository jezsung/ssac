import type { DeviceSpec } from './types'

export const iPhone18Pro: DeviceSpec = {
  name: 'iPhone 18 Pro',
  screenSize: { width: 402, height: 874 },
  pixelRatio: 3,
  screenRadius: { topLeft: 62, topRight: 62, bottomRight: 62, bottomLeft: 62 },
  bezel: { left: 15.8, top: 15.8, right: 15.8, bottom: 15.8 },
  bodyRadius: { topLeft: 78.5, topRight: 78.5, bottomRight: 78.5, bottomLeft: 78.5 },
  thickness: 53,
  edgeRadius: 6.7,
  safeArea: { left: 0, top: 62, right: 0, bottom: 34 },
  landscapeSafeArea: { left: 62, top: 0, right: 62, bottom: 20 },
  cutout: { size: { width: 94, height: 36 }, top: 14.3 },
  buttons: [
    { edge: 'left', offset: 186, length: 41.7, depth: 3 },
    { edge: 'left', offset: 258.3, length: 67.7, depth: 3 },
    { edge: 'left', offset: 344, length: 67.7, depth: 3 },
    { edge: 'right', offset: 281.7, length: 107, depth: 2.7 },
  ],
}

export const iPhone18ProMax: DeviceSpec = {
  name: 'iPhone 18 Pro Max',
  screenSize: { width: 440, height: 956 },
  pixelRatio: 3,
  screenRadius: { topLeft: 62, topRight: 62, bottomRight: 62, bottomLeft: 62 },
  bezel: { left: 15.3, top: 15.3, right: 15.3, bottom: 15.3 },
  bodyRadius: { topLeft: 78.5, topRight: 78.5, bottomRight: 78.5, bottomLeft: 78.5 },
  thickness: 53,
  edgeRadius: 6.7,
  safeArea: { left: 0, top: 62, right: 0, bottom: 34 },
  landscapeSafeArea: { left: 62, top: 0, right: 62, bottom: 20 },
  cutout: { size: { width: 94, height: 36 }, top: 14.5 },
  buttons: [
    { edge: 'left', offset: 186.3, length: 41.7, depth: 2.7 },
    { edge: 'left', offset: 258.7, length: 67.7, depth: 2.7 },
    { edge: 'left', offset: 344.3, length: 67.7, depth: 2.7 },
    { edge: 'right', offset: 282, length: 106.7, depth: 2.7 },
  ],
}

export const iPadPro13M5: DeviceSpec = {
  name: 'iPad Pro 13-inch (M5)',
  screenSize: { width: 1032, height: 1376 },
  pixelRatio: 2,
  screenRadius: { topLeft: 30, topRight: 30, bottomRight: 30, bottomLeft: 30 },
  bezel: { left: 45, top: 45, right: 45, bottom: 45 },
  bodyRadius: { topLeft: 74, topRight: 74, bottomRight: 74, bottomLeft: 74 },
  thickness: 26,
  edgeRadius: 5,
  safeArea: { left: 0, top: 32, right: 0, bottom: 20 },
  landscapeSafeArea: { left: 0, top: 32, right: 0, bottom: 20 },
  buttons: [
    { edge: 'right', offset: 101, length: 52, breadth: 12, depth: 2 },
    { edge: 'right', offset: 164, length: 52, breadth: 12, depth: 2 },
    { edge: 'top', offset: 987, length: 62, breadth: 12, depth: 2 },
  ],
}

export const iPhoneDuoOuter: DeviceSpec = {
  name: 'iPhone Duo (outer)',
  screenSize: { width: 466, height: 678 },
  pixelRatio: 3,
  screenRadius: { topLeft: 8, topRight: 59, bottomRight: 59, bottomLeft: 8 },
  bezel: { left: 25.7, top: 16.2, right: 16, bottom: 16.2 },
  bodyRadius: { topLeft: 26, topRight: 75, bottomRight: 75, bottomLeft: 26 },
  thickness: 56,
  edgeRadius: 5,
  safeArea: { left: 0, top: 0, right: 84, bottom: 34 },
  cutout: { size: { width: 36, height: 36 }, top: 29.7, left: 400.3 },
  buttons: [
    { edge: 'top', offset: 235, length: 65.7, breadth: 12, depth: 2.5 },
    { edge: 'top', offset: 316, length: 65.7, breadth: 12, depth: 2.5 },
    { edge: 'right', offset: 203, length: 112.3, breadth: 12, depth: 2.7 },
  ],
}

export const iPhoneDuoInner: DeviceSpec = {
  name: 'iPhone Duo (inner)',
  screenSize: { width: 669, height: 951 },
  pixelRatio: 3,
  screenRadius: { topLeft: 55, topRight: 55, bottomRight: 55, bottomLeft: 55 },
  bezel: { left: 20.6, top: 20.6, right: 20.6, bottom: 20.6 },
  bodyRadius: { topLeft: 75, topRight: 75, bottomRight: 75, bottomLeft: 75 },
  thickness: 27,
  edgeRadius: 5,
  safeArea: { left: 0, top: 82, right: 0, bottom: 34 },
  landscapeSafeArea: { left: 84, top: 0, right: 0, bottom: 34 },
  buttons: [
    { edge: 'left', offset: 125.7, length: 65.7, breadth: 12, depth: 2.7 },
    { edge: 'left', offset: 206.3, length: 65.7, breadth: 12, depth: 2.7 },
    { edge: 'top', offset: 202.7, length: 112.3, breadth: 12, depth: 3 },
  ],
}

export const pixel10Pro: DeviceSpec = {
  name: 'Pixel 10 Pro',
  platform: 'android',
  screenSize: { width: 1280 / 3, height: 952 },
  pixelRatio: 3,
  screenRadius: { topLeft: 59.2, topRight: 59.2, bottomRight: 59.2, bottomLeft: 59.2 },
  bezel: { left: 19.7, top: 20, right: 20.3, bottom: 17.3 },
  bodyRadius: { topLeft: 80, topRight: 80, bottomRight: 80, bottomLeft: 80 },
  thickness: 56,
  edgeRadius: 6,
  safeArea: { left: 0, top: 52, right: 0, bottom: 24 },
  landscapeSafeArea: { left: 52, top: 52, right: 0, bottom: 24 },
  cutout: { size: { width: 30.5, height: 30.5 }, top: 19 },
  buttons: [
    { edge: 'right', offset: 276.7, length: 77.7, depth: 3.3 },
    { edge: 'right', offset: 399.7, length: 135.7, depth: 3.3 },
  ],
}

export const pixel10ProXL: DeviceSpec = {
  name: 'Pixel 10 Pro XL',
  platform: 'android',
  screenSize: { width: 448, height: 2992 / 3 },
  pixelRatio: 3,
  screenRadius: { topLeft: 52, topRight: 52, bottomRight: 52, bottomLeft: 52 },
  bezel: { left: 20, top: 18.3, right: 19.7, bottom: 18 },
  bodyRadius: { topLeft: 77.7, topRight: 77.7, bottomRight: 77.7, bottomLeft: 77.7 },
  thickness: 54,
  edgeRadius: 6,
  safeArea: { left: 0, top: 52, right: 0, bottom: 24 },
  landscapeSafeArea: { left: 52, top: 52, right: 0, bottom: 24 },
  cutout: { size: { width: 30, height: 30 }, top: 19.7 },
  buttons: [
    { edge: 'right', offset: 280.7, length: 76.3, depth: 3 },
    { edge: 'right', offset: 401.3, length: 133.7, depth: 3 },
  ],
}

export const pixelTablet: DeviceSpec = {
  name: 'Pixel Tablet',
  platform: 'android',
  screenSize: { width: 800, height: 1280 },
  pixelRatio: 2,
  screenRadius: { topLeft: 15.3, topRight: 15.3, bottomRight: 15.3, bottomLeft: 15.3 },
  bezel: { left: 59.5, top: 59.5, right: 58, bottom: 59 },
  bodyRadius: { topLeft: 60.8, topRight: 60.8, bottomRight: 60.8, bottomLeft: 60.8 },
  thickness: 44,
  edgeRadius: 8,
  safeArea: { left: 0, top: 24, right: 0, bottom: 32 },
  landscapeSafeArea: { left: 0, top: 24, right: 0, bottom: 32 },
}

export const galaxyS26Ultra: DeviceSpec = {
  name: 'Galaxy S26 Ultra',
  platform: 'android',
  screenSize: { width: 384, height: 832 },
  pixelRatio: 3.75,
  screenRadius: { topLeft: 29.1, topRight: 29.1, bottomRight: 29.1, bottomLeft: 29.1 },
  bezel: { left: 13.1, top: 13.6, right: 12.9, bottom: 12.8 },
  bodyRadius: { topLeft: 40, topRight: 40, bottomRight: 40, bottomLeft: 40 },
  thickness: 42,
  edgeRadius: 5,
  safeArea: { left: 0, top: 32, right: 0, bottom: 24 },
  landscapeSafeArea: { left: 32, top: 24, right: 0, bottom: 24 },
  cutout: { size: { width: 21.3, height: 21.3 }, top: 8.5 },
  buttons: [
    { edge: 'right', offset: 162.4, length: 105.1, depth: 2.4 },
    { edge: 'right', offset: 317.3, length: 70.1, depth: 2.4 },
  ],
}

export const galaxyTabS12Ultra: DeviceSpec = {
  name: 'Galaxy Tab S12 Ultra',
  platform: 'android',
  screenSize: { width: 924, height: 1480 },
  pixelRatio: 2,
  screenRadius: { topLeft: 25.5, topRight: 25.5, bottomRight: 25.5, bottomLeft: 25.5 },
  bezel: { left: 29, top: 28.5, right: 28.5, bottom: 30 },
  bodyRadius: { topLeft: 46.2, topRight: 46.2, bottomRight: 46.2, bottomLeft: 46.2 },
  thickness: 25,
  safeArea: { left: 0, top: 24, right: 0, bottom: 24 },
  landscapeSafeArea: { left: 0, top: 24, right: 0, bottom: 24 },
  buttons: [
    { edge: 'right', offset: 220, length: 95.5, breadth: 12, depth: 2.5 },
    { edge: 'right', offset: 361, length: 64.5, breadth: 12, depth: 2.5 },
  ],
}
