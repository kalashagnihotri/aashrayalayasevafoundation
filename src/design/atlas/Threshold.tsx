import Image from 'next/image'
import { MotionStage } from './MotionStage'
import { Action } from '../Elements'

export function Threshold() {
  return <MotionStage scene="shelter" id="shelter">
    <div className="atlas-stage atlas-threshold-stage">
      <figure className="atlas-world">
        <Image className="atlas-world-poster" src="/assets/aashrayalaya/motion/shelter-panorama-1531.webp"
          alt="Illustrated timber doorway between layered hills" width={1531} height={323} sizes="(max-width: 850px) 100vw, 1450px" />
        <div data-world-canvas className="atlas-world-canvas" aria-hidden="true" />
        <div className="atlas-world-shade" aria-hidden="true" />
        <figcaption>Symbolic illustration · The Shelter</figcaption>
      </figure>
      <div className="atlas-threshold-copy">
        <p className="atlas-eyebrow">The Shelter</p>
        <h2 id="shelter-heading">More than a roof.</h2>
        <p>Space to rest, familiar faces and time together. A vision of what home could feel like.</p>
        <Action href="#life" down>Continue to daily life</Action>
      </div>
      <ol className="atlas-beats" aria-hidden="true">
        <li data-beat="approach">Approach</li><li data-beat="door">The doorway</li><li data-beat="beyond">Beyond</li>
      </ol>
    </div>
  </MotionStage>
}
