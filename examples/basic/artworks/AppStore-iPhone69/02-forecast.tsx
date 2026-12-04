import { DeviceFrame, iPhone18ProMax, tiltedRight } from 'ssac/devices'
import { defineArtwork } from 'ssac'

import { Caption } from '../../components/Caption'
import { shadow } from '../../components/shadow'
import { messages } from '../../messages'

export default defineArtwork(function Forecast({ locale, capture }) {
  return (
    <>
      <Caption {...messages[locale].forecast} />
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
