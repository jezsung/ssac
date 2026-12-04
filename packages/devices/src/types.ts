export type DeviceEdge = 'left' | 'top' | 'right' | 'bottom'

export type DevicePlatform = 'ios' | 'android'

export interface Size {
  width: number
  height: number
}

export interface Insets {
  left: number
  top: number
  right: number
  bottom: number
}

export interface Corners {
  topLeft: number
  topRight: number
  bottomRight: number
  bottomLeft: number
}

export interface DeviceButton {
  edge: DeviceEdge
  offset: number
  length: number
  breadth?: number
  depth?: number
}

export interface ScreenCutout {
  size: Size
  top: number
  /** Distance from the left of the screen. Centered when omitted. */
  left?: number
}

/** A device's measurements, in logical points. */
export interface DeviceSpec {
  name: string
  /** `ios` by default. */
  platform?: DevicePlatform
  screenSize: Size
  pixelRatio: number
  screenRadius: Corners
  bezel: Insets
  bodyRadius: Corners
  thickness: number
  /** The radius of the rounded front and back edges. 4 by default. */
  edgeRadius?: number
  safeArea?: Insets
  landscapeSafeArea?: Insets
  cutout?: ScreenCutout
  buttons?: DeviceButton[]
}

export type DeviceOrientation = 'portrait' | 'landscapeLeft' | 'landscapeRight'

export interface FramePose {
  /** Turns the device around its vertical axis, in degrees. Positive shows the left side. */
  yaw?: number
  /** Leans the device around its horizontal axis, in degrees. Positive leans the top away. */
  pitch?: number
  /** Rotates the device on the page, in degrees, clockwise for positive values. */
  roll?: number
  /** How strongly far edges shrink. 0 is a parallel projection. */
  perspective?: number
}

export interface FrameFinish {
  /** The frame's color, as `#RRGGBB`. */
  frame: string
  /** The color of the glass around the screen. Black by default. */
  glass?: string
}
