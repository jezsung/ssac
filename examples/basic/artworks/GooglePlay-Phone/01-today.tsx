import { DeviceFrame, pixel10Pro } from 'ssac/devices'
import { defineArtwork } from 'ssac'

import { Caption } from '../../components/Caption'
import { shadow } from '../../components/shadow'
import { messages } from '../../messages'

export default defineArtwork(function Today({ locale, capture }) {
  return (
    <>
      <Caption {...messages[locale].today} />
      <DeviceFrame
        device={pixel10Pro}
        src={capture()}
        statusBar
        shadow={shadow}
        style={{ position: 'absolute', left: '12cqw', top: '42cqh', width: '76cqw' }}
      />
    </>
  )
})
