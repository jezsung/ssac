import { type CSSProperties, type HTMLAttributes, type ReactNode, useId, useMemo } from 'react'

import { type FrameStatusBar, StatusBar } from './StatusBar'
import { black } from './finishes'
import {
  type FrameGeometry,
  type Face,
  type Point,
  frameGeometry,
  bodySizeOf,
  dot,
  normalize,
  quarterTurnsOf,
  screenSizeIn,
} from './geometry'
import type { FrameFinish, DeviceOrientation, FramePose, DeviceSpec, Size } from './types'

export interface FrameShadow {
  color: string
  x?: number
  y?: number
  /** Blur radius, in the device's points. */
  blur?: number
}

export interface DeviceFrameProps extends HTMLAttributes<HTMLDivElement> {
  device: DeviceSpec
  pose?: FramePose
  orientation?: DeviceOrientation
  finish?: FrameFinish
  /** Draws the status bar of the device's platform over the screen. */
  statusBar?: boolean | FrameStatusBar
  /** Painted outside the element's box, in the device's points. It doesn't affect layout. */
  shadow?: FrameShadow
  /** An image that covers the screen. */
  src?: string
  alt?: string
  /** Laid out at the device's logical screen size. */
  children?: ReactNode
}

const LIGHT = normalize([-0.4, -0.6, -0.7])
const HIGHLIGHT = normalize([LIGHT[0], LIGHT[1], LIGHT[2] - 1])

function parseHex(color: string): [number, number, number] {
  const match = /^#?([0-9a-f]{6})$/i.exec(color)
  if (!match) {
    throw new TypeError(`DeviceFrame finish colors must be #RRGGBB, got "${color}"`)
  }
  const value = parseInt(match[1]!, 16)
  return [(value >> 16) & 0xff, (value >> 8) & 0xff, value & 0xff]
}

function shade(base: [number, number, number], normal: Face['normal']): string {
  const diffuse = Math.max(0, dot(normal, LIGHT))
  const specular = Math.pow(Math.max(0, dot(normal, HIGHLIGHT)), 24) * 0.5
  const brightness = 0.45 + 0.65 * diffuse
  const channels = base.map((channel) => {
    const lit = Math.min(255, channel * brightness)
    return Math.round(lit + (255 - lit) * specular)
  })
  return `rgb(${channels.join(' ')})`
}

const pathOf = (points: Point[]) =>
  `M${points.map((point) => `${point.x.toFixed(2)} ${point.y.toFixed(2)}`).join('L')}Z`

function Faces({ faces, base }: { faces: Face[]; base: [number, number, number] }): ReactNode {
  const byColor = new Map<string, string>()
  for (const face of faces) {
    const color = shade(base, face.normal)
    byColor.set(color, (byColor.get(color) ?? '') + pathOf(face.points))
  }
  return [...byColor].map(([color, d]) => (
    <path key={color} d={d} fill={color} stroke={color} strokeWidth={0.5} strokeLinejoin="round" />
  ))
}

/** The size a frame takes at its natural scale, where the screen is at the device's logical size. */
export function frameSizeOf(device: DeviceSpec, pose?: FramePose, orientation?: DeviceOrientation): Size {
  const { width, height } = frameGeometry(device, pose, orientation).bounds
  return { width, height }
}

function Body({
  geometry,
  finish,
  shadow,
}: {
  geometry: FrameGeometry
  finish: FrameFinish
  shadow?: FrameShadow
}): ReactNode {
  const filterId = useId()
  const { bounds } = geometry
  const base = parseHex(finish.frame)
  const silhouette = pathOf(geometry.hull)
  const sigma = shadow?.blur ? shadow.blur * 0.57735 + 0.5 : 0
  const spread = sigma * 3 + Math.max(Math.abs(shadow?.x ?? 0), Math.abs(shadow?.y ?? 0))
  return (
    <svg
      width={bounds.width}
      height={bounds.height}
      viewBox={`${bounds.left} ${bounds.top} ${bounds.width} ${bounds.height}`}
      style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}
      aria-hidden
    >
      {shadow && (
        <>
          <filter
            id={filterId}
            filterUnits="userSpaceOnUse"
            x={bounds.left - spread}
            y={bounds.top - spread}
            width={bounds.width + spread * 2}
            height={bounds.height + spread * 2}
          >
            <feGaussianBlur stdDeviation={sigma} />
          </filter>
          <path
            d={silhouette}
            fill={shadow.color}
            transform={`translate(${shadow.x ?? 0} ${shadow.y ?? 0})`}
            filter={sigma > 0 ? `url(#${filterId})` : undefined}
          />
        </>
      )}
      <Faces faces={geometry.behind} base={base} />
      <path d={silhouette} fill={finish.frame} />
      <Faces faces={geometry.body} base={base} />
      <path d={pathOf(geometry.glass)} fill={finish.glass ?? '#000000'} />
      <Faces faces={geometry.front} base={base} />
    </svg>
  )
}

const fill: CSSProperties = { position: 'absolute', left: 0, top: 0, width: '100%', height: '100%' }

/**
 * Draws a device around its content. It sizes itself like an image: give it a width, and its height follows from
 * the device's proportions.
 */
export function DeviceFrame({
  device,
  pose,
  orientation = 'portrait',
  finish = black,
  statusBar,
  shadow,
  src,
  alt = '',
  children,
  style,
  ...rest
}: DeviceFrameProps): ReactNode {
  const { yaw, pitch, roll, perspective } = pose ?? {}
  const geometry = useMemo(
    () => frameGeometry(device, { yaw, pitch, roll, perspective }, orientation),
    [device, yaw, pitch, roll, perspective, orientation],
  )
  const { bounds } = geometry
  const body = bodySizeOf(device)
  const screen = screenSizeIn(device, orientation)
  const { screenRadius: radius, cutout } = device
  return (
    <div
      {...rest}
      style={{
        position: 'relative',
        containerType: 'inline-size',
        aspectRatio: `${bounds.width} / ${bounds.height}`,
        ...style,
      }}
      data-device-frame={device.name}
    >
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: bounds.width,
          height: bounds.height,
          transformOrigin: '0 0',
          transform: `scale(tan(atan2(100cqw, ${bounds.width}px)))`,
        }}
      >
        <Body geometry={geometry} finish={finish} shadow={shadow} />
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            width: body.width,
            height: body.height,
            transformOrigin: '0 0',
            transform: `matrix3d(${geometry.frontTransform.join(',')})`,
          }}
        >
          <div
            style={{
              position: 'absolute',
              left: device.bezel.left,
              top: device.bezel.top,
              width: device.screenSize.width,
              height: device.screenSize.height,
              overflow: 'hidden',
              borderRadius: `${radius.topLeft}px ${radius.topRight}px ${radius.bottomRight}px ${radius.bottomLeft}px`,
            }}
          >
            <div
              style={{
                position: 'absolute',
                left: (device.screenSize.width - screen.width) / 2,
                top: (device.screenSize.height - screen.height) / 2,
                width: screen.width,
                height: screen.height,
                transform: `rotate(${-quarterTurnsOf(orientation) * 90}deg)`,
                containerType: 'size',
              }}
              data-device-screen=""
            >
              {src !== undefined && <img src={src} alt={alt} style={{ ...fill, objectFit: 'cover' }} />}
              {children}
              {statusBar && (
                <StatusBar device={device} orientation={orientation} statusBar={statusBar === true ? {} : statusBar} />
              )}
            </div>
            {cutout && (
              <div
                style={{
                  position: 'absolute',
                  left: cutout.left ?? (device.screenSize.width - cutout.size.width) / 2,
                  top: cutout.top,
                  width: cutout.size.width,
                  height: cutout.size.height,
                  borderRadius: Math.min(cutout.size.width, cutout.size.height) / 2,
                  background: '#000',
                }}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
