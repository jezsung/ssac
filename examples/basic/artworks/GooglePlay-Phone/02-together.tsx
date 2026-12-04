import { DeviceFrame, pixel10Pro } from 'screenshots-as-code/devices'
import type { ArtworkProps } from 'screenshots-as-code'

import { Caption } from '../../components/Caption'
import { shadow } from '../../components/shadow'

export default function Together({ messages, capture }: ArtworkProps) {
  return (
    <>
      <Caption {...messages.screenshots.together} />
      <DeviceFrame
        device={pixel10Pro}
        pose={{ roll: -6 }}
        src={capture('forecast')}
        statusBar
        shadow={shadow}
        style={{ position: 'absolute', left: '5cqw', top: '44cqh', width: '56cqw' }}
      />
      <DeviceFrame
        device={pixel10Pro}
        pose={{ roll: 5 }}
        src={capture('today')}
        statusBar
        shadow={shadow}
        style={{ position: 'absolute', left: '39cqw', top: '50cqh', width: '56cqw' }}
      />
    </>
  )
}
