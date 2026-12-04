import { DeviceFrame, iPadPro13M5 } from 'ssac/devices'
import { defineArtwork } from 'ssac'

import { Caption } from '../../components/Caption'
import { shadow } from '../../components/shadow'

export default defineArtwork(function Today({ messages, capture }) {
  return (
    <>
      <Caption {...messages.screenshots.today} />
      <DeviceFrame
        device={iPadPro13M5}
        src={capture()}
        statusBar
        shadow={shadow}
        style={{ position: 'absolute', left: '12cqw', top: '34cqh', width: '76cqw' }}
      />
    </>
  )
})
