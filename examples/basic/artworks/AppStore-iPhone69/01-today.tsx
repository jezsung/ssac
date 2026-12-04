import { DeviceFrame, iPhone18ProMax } from 'ssac/devices'
import { defineArtwork } from 'ssac'

import { Caption } from '../../components/Caption'
import { shadow } from '../../components/shadow'

export default defineArtwork(function Today({ messages, capture }) {
  return (
    <>
      <Caption {...messages.screenshots.today} />
      <DeviceFrame
        device={iPhone18ProMax}
        src={capture()}
        statusBar
        shadow={shadow}
        style={{ position: 'absolute', left: '11cqw', top: '44cqh', width: '78cqw' }}
      />
    </>
  )
})
