import { defineArtwork } from 'ssac'

import { messages } from '../messages'

export default defineArtwork(function FeatureGraphic({ locale }) {
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        display: 'grid',
        placeContent: 'center',
        gap: '3cqh',
        background: 'linear-gradient(120deg, #1d4f91, #2f9de1)',
        color: '#fff',
        textAlign: 'center',
      }}
    >
      <div style={{ font: '800 18cqh/1 system-ui', letterSpacing: '-0.02em' }}>Tidepool</div>
      <div style={{ font: '500 8cqh/1.2 system-ui', opacity: 0.85 }}>{messages[locale].tagline}</div>
    </div>
  )
})
