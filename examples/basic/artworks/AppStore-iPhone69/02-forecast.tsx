import { DeviceFrame, iPhone18ProMax, tiltedRight } from 'ssac/devices'
import { defineArtwork } from 'ssac'

import { Caption } from '../../components/Caption'
import { shadow } from '../../components/shadow'

export default defineArtwork(function Forecast({ messages, capture }) {
  return (
    <>
      <Caption {...messages.screenshots.forecast} />
      <DeviceFrame
        device={iPhone18ProMax}
        pose={tiltedRight}
        src={capture()}
        statusBar
        shadow={shadow}
        style={{ position: 'absolute', left: '22cqw', top: '42cqh', width: '92cqw' }}
      />
    </>
  )
})
