import { defineArtwork } from 'ssac'

export default defineArtwork(function Panorama() {
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        background: 'linear-gradient(90deg, #dcecff 0%, #e3f6ee 50%, #fff0d9 100%)',
      }}
    >
      <svg
        viewBox="0 0 300 100"
        preserveAspectRatio="none"
        style={{ position: 'absolute', left: 0, bottom: 0, width: '100%', height: '38%' }}
      >
        <path d="M0 40 C 40 10 80 70 130 40 S 220 10 300 45 V100 H0 Z" fill="#ffffff" fillOpacity={0.55} />
        <path d="M0 65 C 50 45 90 90 150 62 S 250 40 300 70 V100 H0 Z" fill="#ffffff" fillOpacity={0.8} />
      </svg>
    </div>
  )
})
