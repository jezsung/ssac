import { DeviceFrame, iPhone18ProMax } from 'ssac/devices'
import type { ArtworkProps } from 'ssac'

import { Caption } from '../../components/Caption'
import { shadow } from '../../components/shadow'

export default function Today({ messages, capture }: ArtworkProps) {
  return (
    <>
      <Caption {...messages.screenshots.today} />
      <DeviceFrame
        device={iPhone18ProMax}
        src={capture()}
        statusBar
        shadow={shadow}
        style={{ position: 'absolute', left: '11cqw', top: '44cqh', width: '78cqw' }}
      />
    </>
  )
}
