import { DeviceFrame, iPhone18ProMax } from 'screenshots-as-code/devices'
import type { ArtworkProps } from 'screenshots-as-code'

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
