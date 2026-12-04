import { DeviceFrame, iPadPro13M5 } from 'screenshots-as-code/devices'
import type { ArtworkProps } from 'screenshots-as-code'

import { Caption } from '../../components/Caption'
import { shadow } from '../../components/shadow'

export default function Today({ messages, capture }: ArtworkProps) {
  return (
    <>
      <Caption {...messages.screenshots.today} />
      <DeviceFrame
        device={iPadPro13M5}
        src={capture()}
        statusBar
        shadow={shadow}
        style={{ position: 'absolute', left: '12cqw', top: '34cqh', width: '76cqw' }}
      />
    </>
  )
}
