import { DeviceFrame, galaxyTabS12Ultra } from 'ssac/devices'
import { defineArtwork } from 'ssac'

import { Caption } from '../../components/Caption'
import { shadow } from '../../components/shadow'

export default defineArtwork(function Today({ messages, capture }) {
  return (
    <>
      <Caption {...messages.screenshots.today} />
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
