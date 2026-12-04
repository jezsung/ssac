import { DeviceFrame, galaxyTabS12Ultra } from 'ssac/devices'
import { defineArtwork } from 'ssac'

import { Caption } from '../../components/Caption'
import { shadow } from '../../components/shadow'
import { messages } from '../../messages'

export default defineArtwork(function Today({ locale, capture }) {
  return (
    <>
      <Caption {...messages[locale].today} />
      <DeviceFrame
        device={galaxyTabS12Ultra}
        src={capture()}
        statusBar
        shadow={shadow}
        style={{ position: 'absolute', left: '13cqw', top: '36cqh', width: '74cqw' }}
      />
    </>
  )
})
