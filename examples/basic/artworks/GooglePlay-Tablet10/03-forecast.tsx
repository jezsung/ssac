import { DeviceFrame, galaxyTabS12Ultra, tiltedRight } from 'screenshots-as-code/devices'
import type { ArtworkProps } from 'screenshots-as-code'

import { Caption } from '../../components/Caption'
import { shadow } from '../../components/shadow'

export default function Forecast({ messages, capture }: ArtworkProps) {
  return (
    <>
      <Caption {...messages.screenshots.forecast} />
      <DeviceFrame
        device={galaxyTabS12Ultra}
        pose={tiltedRight}
        src={capture()}
        statusBar
        shadow={shadow}
        style={{ position: 'absolute', left: '18cqw', top: '35cqh', width: '80cqw' }}
      />
    </>
  )
}
