import { DeviceFrame, galaxyTabS12Ultra, tiltedRight } from 'ssac/devices'
import { defineArtwork } from 'ssac'

import { Caption } from '../../components/Caption'
import { shadow } from '../../components/shadow'

export default defineArtwork(function Forecast({ messages, capture }) {
  return (
    <>
      <Caption {...messages.screenshots.forecast} />
      <DeviceFrame
        device={galaxyTabS12Ultra}
        pose={tiltedRight}
        src={capture()}
        statusBar
        shadow={shadow}
        style={{ position: 'absolute', left: '18cqw', top: '35cqh', width: '80cqw' }}
      />
    </>
  )
})
