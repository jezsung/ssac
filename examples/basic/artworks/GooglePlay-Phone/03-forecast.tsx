import { DeviceFrame, pixel10Pro, tiltedRight } from 'screenshots-as-code/devices'
import type { ArtworkProps } from 'screenshots-as-code'

import { Caption } from '../../components/Caption'
import { shadow } from '../../components/shadow'

export default function Forecast({ messages, capture }: ArtworkProps) {
  return (
    <>
      <Caption {...messages.screenshots.forecast} />
      <DeviceFrame
        device={pixel10Pro}
        pose={tiltedRight}
        src={capture()}
        statusBar
        shadow={shadow}
        style={{ position: 'absolute', left: '22cqw', top: '40cqh', width: '90cqw' }}
      />
    </>
  )
}
