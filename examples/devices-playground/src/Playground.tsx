import { type CSSProperties, type ChangeEvent, useEffect, useState } from 'react'
import {
  DeviceFrame,
  type DeviceOrientation,
  type DeviceSpec,
  type FrameFinish,
  type FramePose,
  black,
  flat,
  galaxyS26Ultra,
  galaxyTabS12Ultra,
  gold,
  iPadPro13M5,
  iPhone18Pro,
  iPhone18ProMax,
  iPhoneDuoInner,
  iPhoneDuoOuter,
  pixel10Pro,
  pixel10ProXL,
  pixelTablet,
  porcelain,
  silver,
  tiltedLeft,
  tiltedRight,
} from 'screenshots-as-code/devices'

const devices = {
  iPhone18Pro,
  iPhone18ProMax,
  iPadPro13M5,
  iPhoneDuoOuter,
  iPhoneDuoInner,
  pixel10Pro,
  pixel10ProXL,
  pixelTablet,
  galaxyS26Ultra,
  galaxyTabS12Ultra,
} satisfies Record<string, DeviceSpec>

const finishes = { black, silver, gold, porcelain } satisfies Record<string, FrameFinish>

const poses = { flat, tiltedLeft, tiltedRight } satisfies Record<string, FramePose>

type DeviceKey = keyof typeof devices
type FinishKey = keyof typeof finishes

interface State {
  device: DeviceKey
  yaw: number
  pitch: number
  roll: number
  perspective: number
  orientation: DeviceOrientation
  finish: FinishKey
  statusBar: boolean
  shadow: boolean
  width: number
  background: string
}

const initial: State = {
  device: 'iPhone18Pro',
  yaw: 24,
  pitch: 6,
  roll: 0,
  perspective: 0.3,
  orientation: 'portrait',
  finish: 'black',
  statusBar: true,
  shadow: true,
  width: 340,
  background: '#e9eef5',
}

const orientations: { value: DeviceOrientation; label: string }[] = [
  { value: 'portrait', label: 'Portrait' },
  { value: 'landscapeLeft', label: 'Left' },
  { value: 'landscapeRight', label: 'Right' },
]

const shadow = { color: 'rgba(16, 36, 63, 0.3)', y: 28, blur: 56 }

function readHash(): State {
  try {
    return { ...initial, ...JSON.parse(decodeURIComponent(location.hash.slice(1))) }
  } catch {
    return initial
  }
}

function Slider({
  label,
  value,
  min,
  max,
  step,
  unit = '',
  onChange,
}: {
  label: string
  value: number
  min: number
  max: number
  step: number
  unit?: string
  onChange: (value: number) => void
}) {
  return (
    <label className="field">
      <span className="field-label">
        {label}
        <output>
          {value}
          {unit}
        </output>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        onDoubleClick={() => onChange(initial[label.toLowerCase() as 'yaw'] ?? 0)}
      />
    </label>
  )
}

function DemoScreen() {
  return (
    <div className="demo-screen">
      <h3>Today</h3>
      <div className="demo-card">1.8 m</div>
      <div className="demo-row" />
      <div className="demo-row" />
      <div className="demo-row" />
    </div>
  )
}

function snippet(state: State): string {
  const pose = { yaw: state.yaw, pitch: state.pitch, roll: state.roll, perspective: state.perspective }
  const poseText = Object.entries(pose)
    .filter(([key, value]) => value !== (key === 'perspective' ? 0.3 : 0))
    .map(([key, value]) => `${key}: ${value}`)
    .join(', ')
  return [
    '<DeviceFrame',
    `  device={${state.device}}`,
    poseText && `  pose={{ ${poseText} }}`,
    state.orientation !== 'portrait' && `  orientation="${state.orientation}"`,
    state.finish !== 'black' && `  finish={${state.finish}}`,
    state.statusBar && '  statusBar',
    state.shadow && `  shadow={{ color: '${shadow.color}', y: ${shadow.y}, blur: ${shadow.blur} }}`,
    `  style={{ width: ${state.width} }}`,
    '/>',
  ]
    .filter(Boolean)
    .join('\n')
}

export function Playground() {
  const [state, setState] = useState(readHash)
  const [image, setImage] = useState<string>()
  const set =
    <K extends keyof State>(key: K) =>
    (value: State[K]) =>
      setState((current) => ({ ...current, [key]: value }))

  useEffect(() => {
    history.replaceState(null, '', `#${encodeURIComponent(JSON.stringify(state))}`)
  }, [state])

  const device: DeviceSpec = devices[state.device]
  const code = snippet(state)

  const onImage = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (image) {
      URL.revokeObjectURL(image)
    }
    setImage(file ? URL.createObjectURL(file) : undefined)
  }

  return (
    <div className="app">
      <aside className="panel">
        <h1>Devices playground</h1>

        <label className="field">
          <span className="field-label">Device</span>
          <select value={state.device} onChange={(event) => set('device')(event.target.value as DeviceKey)}>
            {(Object.keys(devices) as DeviceKey[]).map((key) => (
              <option key={key} value={key}>
                {devices[key].name}
              </option>
            ))}
          </select>
        </label>

        <h2>Pose</h2>
        <div className="row" style={{ marginBottom: 14 }}>
          {(Object.keys(poses) as (keyof typeof poses)[]).map((key) => (
            <button
              key={key}
              onClick={() => setState((current) => ({ ...current, yaw: 0, pitch: 0, roll: 0, ...poses[key] }))}
            >
              {key}
            </button>
          ))}
        </div>
        <Slider label="Yaw" value={state.yaw} min={-89} max={89} step={1} unit="°" onChange={set('yaw')} />
        <Slider label="Pitch" value={state.pitch} min={-89} max={89} step={1} unit="°" onChange={set('pitch')} />
        <Slider label="Roll" value={state.roll} min={-180} max={180} step={1} unit="°" onChange={set('roll')} />
        <Slider
          label="Perspective"
          value={state.perspective}
          min={0}
          max={1.5}
          step={0.01}
          onChange={set('perspective')}
        />

        <h2>Orientation</h2>
        <div className="segmented" style={{ marginBottom: 14 }}>
          {orientations.map(({ value, label }) => (
            <button key={value} aria-pressed={state.orientation === value} onClick={() => set('orientation')(value)}>
              {label}
            </button>
          ))}
        </div>

        <h2>Look</h2>
        <label className="field">
          <span className="field-label">Finish</span>
          <select value={state.finish} onChange={(event) => set('finish')(event.target.value as FinishKey)}>
            {(Object.keys(finishes) as FinishKey[]).map((key) => (
              <option key={key}>{key}</option>
            ))}
          </select>
        </label>
        <label className="check">
          <input
            type="checkbox"
            checked={state.statusBar}
            onChange={(event) => set('statusBar')(event.target.checked)}
          />
          Status bar
        </label>
        <label className="check">
          <input type="checkbox" checked={state.shadow} onChange={(event) => set('shadow')(event.target.checked)} />
          Shadow
        </label>
        <Slider label="Width" value={state.width} min={120} max={900} step={10} unit="px" onChange={set('width')} />
        <label className="field">
          <span className="field-label">Background</span>
          <input type="color" value={state.background} onChange={(event) => set('background')(event.target.value)} />
        </label>
        <label className="field">
          <span className="field-label">Screen image</span>
          <input type="file" accept="image/*" onChange={onImage} />
        </label>

        <h2>Code</h2>
        <pre className="code">{code}</pre>
        <div className="row">
          <button onClick={() => void navigator.clipboard.writeText(code)}>Copy</button>
          <button onClick={() => setState(initial)}>Reset</button>
        </div>
      </aside>

      <main className="stage" style={{ background: state.background } as CSSProperties}>
        <DeviceFrame
          device={device}
          pose={{ yaw: state.yaw, pitch: state.pitch, roll: state.roll, perspective: state.perspective }}
          orientation={state.orientation}
          finish={finishes[state.finish]}
          statusBar={state.statusBar}
          shadow={state.shadow ? shadow : undefined}
          src={image}
          style={{ width: state.width }}
        >
          {!image && <DemoScreen />}
        </DeviceFrame>
      </main>
    </div>
  )
}
