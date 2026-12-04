import { DeviceFrame, pixel10Pro } from 'screenshots-as-code/devices'
import type { ArtworkProps } from 'screenshots-as-code'

import { Caption } from '../../components/Caption'
import { shadow } from '../../components/shadow'

export default function Today({ messages, capture }: ArtworkProps) {
  return (
    <>
      <Caption {...messages.screenshots.today} />
      <DeviceFrame
        device={pixel10Pro}
        src={capture()}
        statusBar
        shadow={shadow}
        style={{ position: 'absolute', left: '12cqw', top: '42cqh', width: '76cqw' }}
      />
    </>
  )
}
