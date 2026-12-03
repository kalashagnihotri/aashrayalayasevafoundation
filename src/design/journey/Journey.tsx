import Image from 'next/image'
import { ArrowDown } from 'lucide-react'
import { Action, Contours, Foundation, images, InvitationLinks, Photo } from '../Elements'
import { ChapterMenu } from '../ChapterMenu'
import { JourneyMotion } from './JourneyMotion'
import { Collage } from './Collage'

const root = '/assets/aashrayalaya'
const chapters = [
  { href: '#purpose', label: 'Our purpose' },
  { href: '#shelter', label: 'The Shelter' },
  { href: '#life', label: 'Daily life' },
  { href: '#invitation', label: 'Get involved' },
]

function Flower() {
  return <svg className="journey-flower" viewBox="0 0 480 480" aria-hidden="true" fill="none">
    <circle cx="240" cy="240" r="219" stroke="currentColor" opacity=".42" />
    {Array.from({ length: 8 }, (_, index) =>
      <g key={index} transform={`rotate(${index * 45} 240 240)`}>
        <g className="journey-flower-petal">
          <path d="M240 236C204 207 163 141 240 48C317 141 276 207 240 236Z" fill="currentColor" fillOpacity={index % 2 === 0 ? .34 : .17} stroke="currentColor" />
          <path d="M240 235V65 M240 173l-26-25 M240 155l26-24 M240 208l22-18" stroke="currentColor" />
        </g>
      </g>
    )}
    <circle cx="240" cy="240" r="22" fill="currentColor" />
  </svg>
}

export function Journey() {
  return <JourneyMotion>
    <a href="#content" className="concept-skip">Skip to content</a>
    <header className="concept-header journey-header">
      <a className="concept-brand" href="/" aria-label="Aashrayalaya Seva Foundation, current homepage">
        <Image src={`${root}/brand/logo-horizontal.png`} width={919} height={211} alt="Aashrayalaya Seva Foundation" />
      </a>
      <nav className="concept-nav" aria-label="Homepage chapters">
        {chapters.map(link => <a href={link.href} key={link.href}>{link.label}</a>)}
      </nav>
      <ChapterMenu links={chapters} />
    </header>

    <main id="content" tabIndex={-1}>
      <section className="journey-arrival" aria-labelledby="journey-title">
        <div className="journey-opening">
          <div className="journey-lens">
            <Image src={`${root}/homepage/hero-landscape-crop-1122.webp`} alt="An older woman sits at a timber doorway looking out over wooded foothills." width={1122} height={898} sizes="100vw" preload />
            <div className="journey-lens-veil" />
          </div>
          <div className="journey-opening-copy">
            <p className="journey-opening-location">Mehre, Himachal Pradesh</p>
            <h1 className="journey-opening-title" id="journey-title"><span>A place</span><span>to belong.</span></h1>
            <p className="journey-opening-next">A home begins<br />with a welcome.</p>
          </div>
          <div className="journey-opening-bottom">
            <p>Free elder care and good company in the Himalayan foothills. A home we’re working towards.</p>
            <div className="concept-actions">
              <Action href="/admissions" filled>Explore admissions</Action>
              <Action href="#purpose" down>Follow the story</Action>
            </div>
          </div>
          <p className="journey-opening-caption">Concept illustration</p>
        </div>
      </section>

      <section className="journey-purpose" id="purpose" aria-labelledby="journey-purpose-title">
        <div className="journey-purpose-stage">
          <div className="journey-purpose-art">
            <Flower />
            <Photo file={images.connection} className="journey-purpose-photo" sizes="304px" />
          </div>
          <div className="journey-purpose-copy">
            <div className="journey-purpose-first">
              <h2 id="journey-purpose-title">Care without<br />conditions.</h2>
              <p>Seva means service freely given. It begins by making time for each person.</p>
            </div>
            <div className="journey-purpose-next">
              <p>Care, freely given.</p>
              <p>At Aashrayalaya, the ability to pay will never be a condition of belonging.</p>
            </div>
            <Action href="/mission">Our mission</Action>
          </div>
        </div>
      </section>

      <section className="journey-shelter" id="shelter" aria-labelledby="journey-shelter-title">
        <div className="journey-shelter-stage">
          <div className="journey-shelter-view">
            <Image className="journey-ridge" src={`${root}/homepage/foothills-699.webp`} alt="Wooded foothills layered in soft evening light." width={699} height={393} sizes="100vw" />
            <div className="journey-shelter-shade" />
            <Contours className="journey-shelter-contours" />
          </div>
          <div className="journey-shelter-intro">
            <p>The Shelter</p>
            <h2 id="journey-shelter-title">More than a roof.</h2>
          </div>
          <div className="journey-shelter-last">
            <p>A familiar view.</p>
            <p>Space to rest. A little time together. The everyday comforts that help a place feel like home.</p>
          </div>
          <p className="journey-shelter-caption">Concept illustration · Himalayan foothills</p>
        </div>
      </section>

      <section className="journey-life" id="life" aria-labelledby="journey-life-title">
        <div className="journey-life-intro">
          <h2 id="journey-life-title">Life, in good<br />company.</h2>
          <div><p>Familiar routines, fresh air and time for conversations that unfold at their own pace.</p><Action href="/life">Life at Aashrayalaya</Action></div>
        </div>
        <Collage>
          <div className="journey-plate" data-plate="0"><Photo file={images.tea} sizes="590px" /></div>
          <div className="journey-plate" data-plate="1"><Photo file={images.garden} sizes="404px" /></div>
          <div className="journey-plate" data-plate="2"><Photo file={images.veranda} sizes="311px" /></div>
        </Collage>
      </section>

      <section className="journey-invitation" id="invitation" aria-labelledby="journey-invitation-title">
        <Contours className="journey-invitation-contours" />
        <div>
          <h2 id="journey-invitation-title">Together, we<br />make it possible.</h2>
          <a href="#content" className="journey-return">Back to the beginning <ArrowDown size={17} aria-hidden="true" /></a>
        </div>
        <InvitationLinks />
      </section>
    </main>
    <Foundation concept="journey" />
  </JourneyMotion>
}
