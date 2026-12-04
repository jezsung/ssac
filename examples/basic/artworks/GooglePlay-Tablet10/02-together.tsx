import { DeviceFrame, galaxyTabS12Ultra } from 'screenshots-as-code/devices'
import type { ArtworkProps } from 'screenshots-as-code'

import { Caption } from '../../components/Caption'
import { shadow } from '../../components/shadow'

export default function Together({ messages, capture }: ArtworkProps) {
  return (
    <>
      <Caption {...messages.screenshots.together} />
      <DeviceFrame
        device={galaxyTabS12Ultra}
        pose={{ roll: -6 }}
        src={capture('forecast')}
        statusBar
        shadow={shadow}
        style={{ position: 'absolute', left: '5cqw', top: '38cqh', width: '56cqw' }}
      />
      <DeviceFrame
        device={galaxyTabS12Ultra}
        pose={{ roll: 5 }}
        src={capture('today')}
        statusBar
        shadow={shadow}
        style={{ position: 'absolute', left: '39cqw', top: '45cqh', width: '56cqw' }}
      />
    </>
  )
}
