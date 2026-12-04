import { DeviceFrame, iPhone18ProMax } from 'screenshots-as-code/devices'
import type { ArtworkProps } from 'screenshots-as-code'

import { Caption } from '../../components/Caption'
import { shadow } from '../../components/shadow'

export default function Together({ messages, capture }: ArtworkProps) {
  return (
    <>
      <Caption {...messages.screenshots.together} />
      <DeviceFrame
        device={iPhone18ProMax}
        pose={{ roll: -6 }}
        src={capture('forecast')}
        statusBar
        shadow={shadow}
        style={{ position: 'absolute', left: '5cqw', top: '46cqh', width: '56cqw' }}
      />
      <DeviceFrame
        device={iPhone18ProMax}
        pose={{ roll: 5 }}
        src={capture('today')}
        statusBar
        shadow={shadow}
        style={{ position: 'absolute', left: '39cqw', top: '52cqh', width: '56cqw' }}
      />
    </>
  )
}
