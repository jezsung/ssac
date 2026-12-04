import type { ArtworkProps } from 'screenshots-as-code'
import { DeviceFrame, iPhone18ProMax } from 'screenshots-as-code/devices'

export default function Welcome({ messages, capture }: ArtworkProps) {
  return (
    <>
      <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(160deg, #dcecff, #fff0d9)' }} />
      <h1
        style={{
          position: 'absolute',
          inset: '10cqw 8cqw auto',
          margin: 0,
          font: '700 10cqw/1.1 system-ui, sans-serif',
          letterSpacing: '-0.02em',
        }}
      >
        {messages.screenshots.welcome.title}
      </h1>
      <DeviceFrame
        device={iPhone18ProMax}
        src={capture()}
        style={{ position: 'absolute', left: '11cqw', top: '44cqh', width: '78cqw' }}
      />
    </>
  )
}
