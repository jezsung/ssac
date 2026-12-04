import { DeviceFrame, iPadPro13M5 } from 'screenshots-as-code/devices'
import type { ArtworkProps } from 'screenshots-as-code'

import { Caption } from '../../components/Caption'
import { shadow } from '../../components/shadow'

export default function Together({ messages, capture }: ArtworkProps) {
  return (
    <>
      <Caption {...messages.screenshots.together} />
      <DeviceFrame
        device={iPadPro13M5}
        pose={{ roll: -6 }}
        src={capture('forecast')}
        statusBar
        shadow={shadow}
        style={{ position: 'absolute', left: '5cqw', top: '36cqh', width: '56cqw' }}
      />
      <DeviceFrame
        device={iPadPro13M5}
        pose={{ roll: 5 }}
        src={capture('today')}
        statusBar
        shadow={shadow}
        style={{ position: 'absolute', left: '39cqw', top: '43cqh', width: '56cqw' }}
      />
    </>
  )
}
