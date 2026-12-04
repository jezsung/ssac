import { DeviceFrame, iPhone18ProMax } from 'ssac/devices'
import { defineArtwork } from 'ssac'

import { AlertScreen } from '../../components/AlertScreen'
import { Caption } from '../../components/Caption'
import { shadow } from '../../components/shadow'

export default defineArtwork(function Alerts({ messages }) {
  return (
    <>
      <Caption {...messages.screenshots.alerts} />
      <DeviceFrame
        device={iPhone18ProMax}
        pose={{ yaw: -14, pitch: 4, roll: 4 }}
        statusBar={{ color: '#ffffff' }}
        shadow={shadow}
        style={{ position: 'absolute', left: '30cqw', top: '47cqh', width: '80cqw' }}
      >
        <AlertScreen />
      </DeviceFrame>
    </>
  )
})
