import { DeviceFrame, galaxyTabS12Ultra } from 'screenshots-as-code/devices'
import type { ArtworkProps } from 'screenshots-as-code'

import { Caption } from '../../components/Caption'
import { shadow } from '../../components/shadow'

export default function Today({ messages, capture }: ArtworkProps) {
  return (
    <>
      <Caption {...messages.screenshots.today} />
      <DeviceFrame
        device={galaxyTabS12Ultra}
        src={capture()}
        statusBar
        shadow={shadow}
        style={{ position: 'absolute', left: '13cqw', top: '36cqh', width: '74cqw' }}
      />
    </>
  )
}
