import { DeviceFrame, galaxyTabS12Ultra } from 'ssac/devices'
import { defineArtwork } from 'ssac'

import { AlertScreen } from '../../components/AlertScreen'
import { Caption } from '../../components/Caption'
import { shadow } from '../../components/shadow'
import { messages } from '../../messages'

export default defineArtwork(function Alerts({ locale }) {
  return (
    <>
      <Caption {...messages[locale].alerts} />
      <DeviceFrame
        device={galaxyTabS12Ultra}
        pose={{ yaw: -14, pitch: 4, roll: 4 }}
        statusBar={{ color: '#ffffff' }}
        shadow={shadow}
        style={{ position: 'absolute', left: '30cqw', top: '40cqh', width: '76cqw' }}
      >
        <AlertScreen />
      </DeviceFrame>
    </>
  )
})
