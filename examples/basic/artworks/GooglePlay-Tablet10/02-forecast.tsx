import { DeviceFrame, galaxyTabS12Ultra, tiltedRight } from 'ssac/devices'
import { defineArtwork } from 'ssac'

import { Caption } from '../../components/Caption'
import { shadow } from '../../components/shadow'
import { messages } from '../../messages'

export default defineArtwork(function Forecast({ locale, capture }) {
  return (
    <>
      <Caption {...messages[locale].forecast} />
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
