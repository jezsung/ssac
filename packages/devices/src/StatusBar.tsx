import type { ReactNode } from 'react'

import { safeAreaIn, screenSizeIn } from './geometry'
import type { DeviceOrientation, DeviceSpec } from './types'

export interface FrameStatusBar {
  time?: string
  color?: string
  fontFamily?: string
}

const MINIMUM_INSET = 20

const DEFAULT_FONT = "-apple-system, 'SF Pro Text', system-ui, 'Helvetica Neue', sans-serif"

function arc(cx: number, cy: number, radius: number, closed: boolean): string {
  const x = radius * Math.SQRT1_2
  const path = `M${cx - x} ${cy - x}A${radius} ${radius} 0 0 1 ${cx + x} ${cy - x}`
  return closed ? `${path}L${cx} ${cy}Z` : path
}

interface Layout {
  scale: number
  time: { x: number; y: number }
  icons: { x: number; y: number }
  centered: boolean
}

function IosStatusBar({ layout, statusBar }: { layout: Layout; statusBar: Required<FrameStatusBar> }): ReactNode {
  const { scale, time, icons, centered } = layout
  const { color } = statusBar
  const iconsWidth = 76
  return (
    <>
      <text
        x={time.x}
        y={time.y}
        fill={color}
        fontFamily={statusBar.fontFamily}
        fontSize={17 * scale}
        fontWeight={600}
        textAnchor={centered ? 'middle' : 'start'}
        dominantBaseline="central"
      >
        {statusBar.time}
      </text>
      <g
        transform={`translate(${icons.x - iconsWidth * scale * (centered ? 0.5 : 1)} ${icons.y - 6 * scale}) scale(${scale})`}
        fill={color}
      >
        {[4.5, 6.5, 9, 12].map((height, index) => (
          <rect key={index} x={index * 5} y={12 - height} width={3} height={height} rx={1} />
        ))}
        <path d={arc(33.5, 11.5, 3.4, true)} />
        {[6.6, 10.4].map((radius) => (
          <path key={radius} d={arc(33.5, 11.5, radius, false)} fill="none" stroke={color} strokeWidth={2.2} />
        ))}
        <rect x={49} y={0.5} width={24} height={11} rx={3.5} fill="none" stroke={color} strokeOpacity={0.4} />
        <rect x={50.5} y={2} width={21} height={8} rx={2} />
        <rect x={74} y={4} width={1.5} height={4} rx={0.75} fillOpacity={0.4} />
      </g>
    </>
  )
}

export function StatusBar({
  device,
  orientation,
  statusBar,
}: {
  device: DeviceSpec
  orientation: DeviceOrientation
  statusBar: FrameStatusBar
}): ReactNode {
  const resolved = { time: '9:41', color: '#000000', fontFamily: DEFAULT_FONT, ...statusBar }
  const size = screenSizeIn(device, orientation)
  const safeArea = safeAreaIn(device, orientation)
  const cutout = device.cutout
  let content: ReactNode = null

  if (device.platform === 'android') {
    if (safeArea.top >= MINIMUM_INSET) {
      const padding = 28
      const iconHeight = 13
      const y = cutout && orientation === 'portrait' ? cutout.top + cutout.size.height / 2 : safeArea.top / 2
      const left = safeArea.left + padding
      const right = size.width - safeArea.right - padding
      content = (
        <>
          <text
            x={left}
            y={y}
            fill={resolved.color}
            fontFamily={resolved.fontFamily}
            fontSize={14}
            fontWeight={500}
            dominantBaseline="central"
          >
            {resolved.time}
          </text>
          <g transform={`translate(${right - 67} ${y - iconHeight / 2})`} fill={resolved.color}>
            <path d={arc(9, iconHeight, iconHeight, true)} />
            <path
              d={`M23.75 ${iconHeight - 0.75}L35.25 ${iconHeight - 0.75}L35.25 1.25Z`}
              stroke={resolved.color}
              strokeWidth={1.5}
              strokeLinejoin="round"
            />
            <rect x={41} y={0} width={24} height={iconHeight} rx={4} />
            <rect x={65.5} y={4} width={1.5} height={5} rx={0.75} />
          </g>
        </>
      )
    }
  } else if (cutout && cutout.left === undefined && orientation === 'portrait') {
    const ear = (size.width - cutout.size.width) / 4
    const y = cutout.top + cutout.size.height / 2
    content = (
      <IosStatusBar
        layout={{ scale: 1, time: { x: ear, y }, icons: { x: size.width - ear, y }, centered: true }}
        statusBar={resolved}
      />
    )
  } else if (safeArea.top >= MINIMUM_INSET) {
    const y = safeArea.top / 2
    content = (
      <IosStatusBar
        layout={{ scale: 0.75, time: { x: 22, y }, icons: { x: size.width - 22, y }, centered: false }}
        statusBar={resolved}
      />
    )
  }

  if (!content) {
    return null
  }
  return (
    <svg
      width={size.width}
      height={size.height}
      viewBox={`0 0 ${size.width} ${size.height}`}
      style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none' }}
      aria-hidden
    >
      {content}
    </svg>
  )
}
