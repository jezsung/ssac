import { DeviceFrame, iPadPro13M5 } from 'screenshots-as-code/devices'
import type { ArtworkProps } from 'screenshots-as-code'

import { AlertScreen } from '../../components/AlertScreen'
import { Caption } from '../../components/Caption'
import { shadow } from '../../components/shadow'

export default function Alerts({ messages }: ArtworkProps) {
  return (
    <>
      <Caption {...messages.screenshots.alerts} />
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
}
