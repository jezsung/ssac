import { DeviceFrame, iPadPro13M5, tiltedRight } from 'screenshots-as-code/devices'
import type { ArtworkProps } from 'screenshots-as-code'

import { Caption } from '../../components/Caption'
import { shadow } from '../../components/shadow'

export default function Forecast({ messages, capture }: ArtworkProps) {
  return (
    <>
      <Caption {...messages.screenshots.forecast} />
      <DeviceFrame
        device={iPadPro13M5}
        pose={tiltedRight}
        src={capture()}
        statusBar
        shadow={shadow}
        style={{ position: 'absolute', left: '18cqw', top: '33cqh', width: '80cqw' }}
      />
    </>
  )
}
