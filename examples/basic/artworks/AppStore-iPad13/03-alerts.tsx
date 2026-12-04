import { DeviceFrame, iPadPro13M5 } from 'ssac/devices'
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
        device={iPadPro13M5}
        pose={{ yaw: -14, pitch: 4, roll: 4 }}
        statusBar={{ color: '#ffffff' }}
        shadow={shadow}
        style={{ position: 'absolute', left: '30cqw', top: '38cqh', width: '78cqw' }}
      >
        <AlertScreen />
      </DeviceFrame>
    </>
  )
})
