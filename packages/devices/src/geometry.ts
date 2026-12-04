import type { DeviceOrientation, FramePose, DeviceButton, DeviceSpec, Insets, Size } from './types'

export function bodySizeOf(device: DeviceSpec): Size {
  return {
    width: device.screenSize.width + device.bezel.left + device.bezel.right,
    height: device.screenSize.height + device.bezel.top + device.bezel.bottom,
  }
}

export function screenSizeIn(device: DeviceSpec, orientation: DeviceOrientation): Size {
  const { width, height } = device.screenSize
  return orientation === 'portrait' ? { width, height } : { width: height, height: width }
}

export function safeAreaIn(device: DeviceSpec, orientation: DeviceOrientation): Insets {
  const landscape = device.landscapeSafeArea ?? { left: 0, top: 0, right: 0, bottom: 0 }
  switch (orientation) {
    case 'portrait':
      return device.safeArea ?? { left: 0, top: 0, right: 0, bottom: 0 }
    case 'landscapeLeft':
      return landscape
    case 'landscapeRight':
      return { left: landscape.right, top: landscape.top, right: landscape.left, bottom: landscape.bottom }
  }
}

export interface Point {
  x: number
  y: number
}

export interface Bounds {
  left: number
  top: number
  width: number
  height: number
}

type Vec3 = readonly [number, number, number]

type Matrix = number[]

export interface Face {
  points: Point[]
  normal: Vec3
}

export interface FrameGeometry {
  /** Faces hidden behind the body, such as buttons on the far side. */
  behind: Face[]
  body: Face[]
  /** Faces in front of the body, such as buttons on the near side. */
  front: Face[]
  glass: Point[]
  hull: Point[]
  bounds: Bounds
  /** Places the device's front, a box of its body size, in the bounds. Column-major, as CSS `matrix3d` takes it. */
  frontTransform: Matrix
}

const CORNER_SEGMENTS = 16
const EDGE_SEGMENTS = 4
const BUTTON_SEGMENTS = 8

const quarterTurns = { portrait: 0, landscapeLeft: -1, landscapeRight: 1 } satisfies Record<DeviceOrientation, number>

export function quarterTurnsOf(orientation: DeviceOrientation): number {
  return quarterTurns[orientation]
}

const radians = (degrees: number) => (degrees * Math.PI) / 180

const add = (a: Vec3, b: Vec3): Vec3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]]

const scale = (a: Vec3, factor: number): Vec3 => [a[0] * factor, a[1] * factor, a[2] * factor]

export const dot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]

export function normalize(a: Vec3): Vec3 {
  const length = Math.sqrt(dot(a, a))
  return length === 0 ? a : scale(a, 1 / length)
}

function multiply(a: Matrix, b: Matrix): Matrix {
  const result = new Array<number>(16).fill(0)
  for (let column = 0; column < 4; column++) {
    for (let row = 0; row < 4; row++) {
      let sum = 0
      for (let k = 0; k < 4; k++) {
        sum += a[k * 4 + row]! * b[column * 4 + k]!
      }
      result[column * 4 + row] = sum
    }
  }
  return result
}

const identity = (): Matrix => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]

const translation = (x: number, y: number, z: number): Matrix => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1]

function rotationX(angle: number): Matrix {
  const c = Math.cos(angle)
  const s = Math.sin(angle)
  return [1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]
}

function rotationY(angle: number): Matrix {
  const c = Math.cos(angle)
  const s = Math.sin(angle)
  return [c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]
}

function rotationZ(angle: number): Matrix {
  const c = Math.cos(angle)
  const s = Math.sin(angle)
  return [c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]
}

function convexHull(points: Point[]): Point[] {
  const sorted = [...points].sort((a, b) => a.x - b.x || a.y - b.y)
  const cross = (origin: Point, a: Point, b: Point) =>
    (a.x - origin.x) * (b.y - origin.y) - (a.y - origin.y) * (b.x - origin.x)
  const chain = (ordered: Point[]) => {
    const result: Point[] = []
    for (const point of ordered) {
      while (result.length >= 2 && cross(result[result.length - 2]!, result[result.length - 1]!, point) <= 0) {
        result.pop()
      }
      result.push(point)
    }
    result.pop()
    return result
  }
  return [...chain(sorted), ...chain([...sorted].reverse())]
}

export function frameGeometry(
  device: DeviceSpec,
  pose: FramePose = {},
  orientation: DeviceOrientation = 'portrait',
): FrameGeometry {
  const { yaw = 0, pitch = 0, roll = 0, perspective = 0.3 } = pose
  if (!(yaw > -90 && yaw < 90)) {
    throw new RangeError('yaw must be between -90 and 90 degrees')
  }
  if (!(pitch > -90 && pitch < 90)) {
    throw new RangeError('pitch must be between -90 and 90 degrees')
  }
  if (!(perspective >= 0)) {
    throw new RangeError('perspective must not be negative')
  }

  const size = bodySizeOf(device)
  const depth = perspective / size.height
  const rotation = [
    rotationZ(radians(roll)),
    rotationX(-radians(pitch)),
    rotationY(-radians(yaw)),
    rotationZ((quarterTurns[orientation] * Math.PI) / 2),
  ].reduce(multiply)

  const rotate = (point: Vec3): Vec3 => [
    rotation[0]! * point[0] + rotation[4]! * point[1] + rotation[8]! * point[2],
    rotation[1]! * point[0] + rotation[5]! * point[1] + rotation[9]! * point[2],
    rotation[2]! * point[0] + rotation[6]! * point[1] + rotation[10]! * point[2],
  ]

  const project = (point: Vec3): Point => {
    const w = 1 + point[2] * depth
    return { x: point[0] / w, y: point[1] / w }
  }

  const facesViewer = (center: Vec3, normal: Vec3) => {
    return dot(normal, [-center[0] * depth, -center[1] * depth, -1 - center[2] * depth]) > 0
  }

  const face = (corners: Vec3[], normal: Vec3): Face | null => {
    const center = scale(corners.reduce(add), 1 / corners.length)
    return facesViewer(center, normal) ? { points: corners.map(project), normal } : null
  }

  const behind: Face[] = []
  const body: Face[] = []
  const front: Face[] = []
  const outline: Point[] = []

  const halfThickness = device.thickness / 2
  const edge = Math.min(device.edgeRadius ?? 4, halfThickness)
  const shortestSide = Math.min(size.width, size.height)

  const normals: Point[] = []
  const centers: Point[] = []
  const radii: number[] = []
  const corners: [number, number, number, number][] = [
    [-1, -1, Math.PI, device.bodyRadius.topLeft],
    [1, -1, Math.PI * 1.5, device.bodyRadius.topRight],
    [1, 1, 0, device.bodyRadius.bottomRight],
    [-1, 1, Math.PI * 0.5, device.bodyRadius.bottomLeft],
  ]
  for (const [signX, signY, start, corner] of corners) {
    const radius = Math.min(Math.max(corner, edge), shortestSide / 2)
    const center = { x: signX * (size.width / 2 - radius), y: signY * (size.height / 2 - radius) }
    for (let i = 0; i <= CORNER_SEGMENTS; i++) {
      const angle = start + ((i / CORNER_SEGMENTS) * Math.PI) / 2
      normals.push({ x: Math.cos(angle), y: Math.sin(angle) })
      centers.push(center)
      radii.push(radius)
    }
  }

  const profile: [number, number][] = []
  for (let i = 0; i <= EDGE_SEGMENTS; i++) {
    const angle = ((i / EDGE_SEGMENTS) * Math.PI) / 2
    profile.push([edge - edge * Math.sin(angle), -halfThickness + edge - edge * Math.cos(angle)])
  }
  for (let i = EDGE_SEGMENTS; i >= 0; i--) {
    const angle = ((i / EDGE_SEGMENTS) * Math.PI) / 2
    profile.push([edge - edge * Math.sin(angle), halfThickness - edge + edge * Math.cos(angle)])
  }

  const rings = profile.map(([inset, z]) =>
    normals.map((normal, i) =>
      rotate([centers[i]!.x + normal.x * (radii[i]! - inset), centers[i]!.y + normal.y * (radii[i]! - inset), z]),
    ),
  )

  for (let j = 0; j < profile.length - 1; j++) {
    const outward = profile[j]![0] - profile[j + 1]![0]
    const along = profile[j + 1]![1] - profile[j]![1]
    const length = Math.sqrt(outward * outward + along * along)
    for (let i = 0; i < normals.length; i++) {
      const next = (i + 1) % normals.length
      const direction = { x: normals[i]!.x + normals[next]!.x, y: normals[i]!.y + normals[next]!.y }
      const distance = Math.hypot(direction.x, direction.y)
      const normal = rotate([
        ((direction.x / distance) * along) / length,
        ((direction.y / distance) * along) / length,
        -outward / length,
      ])
      const quad = face([rings[j]![i]!, rings[j]![next]!, rings[j + 1]![next]!, rings[j + 1]![i]!], normal)
      if (quad) {
        body.push(quad)
      }
    }
  }

  const glass = rings[0]!.map(project)
  const hull = convexHull(rings.flatMap((ring) => ring.map(project)))
  outline.push(...hull)

  const addButton = (button: DeviceButton) => {
    const { breadth = 20, depth: height = 1.5 } = button
    const [origin, along, outward]: [Vec3, Vec3, Vec3] = {
      left: [
        [-size.width / 2, -size.height / 2, 0],
        [0, 1, 0],
        [-1, 0, 0],
      ] as [Vec3, Vec3, Vec3],
      right: [
        [size.width / 2, -size.height / 2, 0],
        [0, 1, 0],
        [1, 0, 0],
      ] as [Vec3, Vec3, Vec3],
      top: [
        [-size.width / 2, -size.height / 2, 0],
        [1, 0, 0],
        [0, -1, 0],
      ] as [Vec3, Vec3, Vec3],
      bottom: [
        [-size.width / 2, size.height / 2, 0],
        [1, 0, 0],
        [0, 1, 0],
      ] as [Vec3, Vec3, Vec3],
    }[button.edge]

    const radius = Math.min(breadth, button.length) / 2
    const ends: [number, number][] = [
      [button.offset + button.length - radius, -Math.PI / 2],
      [button.offset + radius, Math.PI / 2],
    ]
    const positions: [number, number][] = []
    const buttonNormals: [number, number][] = []
    for (const [center, start] of ends) {
      for (let i = 0; i <= BUTTON_SEGMENTS; i++) {
        const angle = start + (i / BUTTON_SEGMENTS) * Math.PI
        const normal: [number, number] = [Math.cos(angle), Math.sin(angle)]
        buttonNormals.push(normal)
        positions.push([center + normal[0] * radius, normal[1] * radius])
      }
    }

    const at = (index: number, raised: number) => {
      const [distance, z] = positions[index]!
      return rotate(add(add(add(origin, scale(along, distance)), [0, 0, z]), scale(outward, raised)))
    }

    const faces: Face[] = []
    for (let i = 0; i < positions.length; i++) {
      const next = (i + 1) % positions.length
      const normal = rotate(
        normalize(
          add(scale(along, buttonNormals[i]![0] + buttonNormals[next]![0]), [
            0,
            0,
            buttonNormals[i]![1] + buttonNormals[next]![1],
          ]),
        ),
      )
      const side = face([at(i, -1), at(next, -1), at(next, height), at(i, height)], normal)
      if (side) {
        faces.push(side)
      }
    }
    const cap = positions.map((_, i) => at(i, height))
    const capFace = face(cap, rotate(outward))
    if (capFace) {
      faces.push(capFace)
    }
    ;(capFace ? front : behind).push(...faces)
    outline.push(...cap.map(project))
  }
  device.buttons?.forEach(addButton)

  const xs = outline.map((point) => point.x)
  const ys = outline.map((point) => point.y)
  const left = Math.min(...xs)
  const top = Math.min(...ys)
  const bounds = { left, top, width: Math.max(...xs) - left, height: Math.max(...ys) - top }

  const projection = identity()
  projection[11] = depth
  const frontTransform = [
    translation(-left, -top, 0),
    projection,
    rotation,
    translation(-size.width / 2, -size.height / 2, -halfThickness),
  ].reduce(multiply)

  return { behind, body, front, glass, hull, bounds, frontTransform }
}
