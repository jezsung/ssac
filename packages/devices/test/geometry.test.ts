import { describe, expect, it } from 'vitest'

import * as devices from '../src/devices'
import { iPadPro13M5, iPhone18Pro } from '../src/devices'
import { frameGeometry, bodySizeOf } from '../src/geometry'
import { flat, tiltedRight } from '../src/poses'

const apply = (matrix: number[], x: number, y: number) => {
  const w = matrix[3]! * x + matrix[7]! * y + matrix[15]!
  return {
    x: (matrix[0]! * x + matrix[4]! * y + matrix[12]!) / w,
    y: (matrix[1]! * x + matrix[5]! * y + matrix[13]!) / w,
  }
}

describe('frameGeometry', () => {
  it('bounds a flat device by its body and buttons', () => {
    for (const device of Object.values(devices)) {
      const body = bodySizeOf(device)
      const { bounds } = frameGeometry(device)
      expect(bounds.width, device.name).toBeGreaterThanOrEqual(body.width - 0.01)
      expect(bounds.width, device.name).toBeLessThan(body.width + 8)
      expect(bounds.height, device.name).toBeGreaterThanOrEqual(body.height - 0.01)
      expect(bounds.height, device.name).toBeLessThan(body.height + 8)
    }
  })

  it('maps the front of a flat device onto the body, offset by its buttons', () => {
    const device = iPhone18Pro
    const body = bodySizeOf(device)
    const { bounds, frontTransform } = frameGeometry(device, { perspective: 0 })
    const topLeft = apply(frontTransform, 0, 0)
    const bottomRight = apply(frontTransform, body.width, body.height)
    expect(topLeft.x).toBeCloseTo(-body.width / 2 - bounds.left, 5)
    expect(bottomRight.x - topLeft.x).toBeCloseTo(body.width, 5)
    expect(bottomRight.y - topLeft.y).toBeCloseTo(body.height, 5)
  })

  it('swaps the sides in landscape', () => {
    const device = iPadPro13M5
    const portrait = frameGeometry(device).bounds
    const sideways = frameGeometry(device, flat, 'landscapeLeft').bounds
    expect(sideways.width).toBeCloseTo(portrait.height, 5)
    expect(sideways.height).toBeCloseTo(portrait.width, 5)
  })

  it('shows the near side of a tilted device and hides its far buttons', () => {
    const flat = frameGeometry(iPhone18Pro)
    const tilted = frameGeometry(iPhone18Pro, tiltedRight)
    expect(tilted.body.length).toBeGreaterThan(0)
    expect(tilted.behind.length).toBeGreaterThan(0)
    expect(tilted.front.length).toBeGreaterThan(0)
    expect(tilted.bounds.width).toBeLessThan(flat.bounds.width)
  })

  it('rejects poses that turn the screen away', () => {
    expect(() => frameGeometry(iPhone18Pro, { yaw: 90 })).toThrow(RangeError)
    expect(() => frameGeometry(iPhone18Pro, { perspective: -1 })).toThrow(RangeError)
  })
})
