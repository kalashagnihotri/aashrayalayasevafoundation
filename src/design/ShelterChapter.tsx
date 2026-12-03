'use client'

import { useEffect, useRef, useState } from 'react'
import type { Concept } from './Elements'

const posterRoot = '/assets/aashrayalaya/motion'

export function ShelterChapter({ concept }: { concept: Concept }) {
  const region = useRef<HTMLDivElement>(null)
  const host = useRef<HTMLDivElement>(null)
  const [status, setStatus] = useState<'idle' | 'ready' | 'fallback'>('idle')
  const [still, setStill] = useState(false)
  const [walked, setWalked] = useState(false)

  useEffect(() => {
    const chapter = region.current
    const canvasHost = host.current
    if (!chapter || !canvasHost || still) return
    const preference = window.matchMedia('(min-width: 980px) and (min-height: 620px) and (pointer: fine) and (prefers-reduced-motion: no-preference)')
    const dataSaver = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData
    let dispose: (() => void) | undefined
    let observer: IntersectionObserver | undefined
    let generation = 0

    function stop() {
      generation++
      observer?.disconnect()
      dispose?.()
      dispose = undefined
    }

    function prepare() {
      stop()
      setStatus('idle')
      if (!preference.matches || dataSaver || (navigator.hardwareConcurrency || 4) < 4) return
      observer = new IntersectionObserver(async ([entry]) => {
        if (!entry?.isIntersecting || !chapter || !canvasHost) return
        observer?.disconnect()
        const start = ++generation
        try {
          const { mountShelter } = await import('./shelter-scene')
          if (start !== generation) return
          dispose = mountShelter(canvasHost, chapter, concept, () => {
            setStatus('fallback')
            setWalked(false)
          })
          setStatus('ready')
          setWalked(true)
        } catch {
          if (start === generation) {
            setStatus('fallback')
            setWalked(false)
          }
        }
      }, { rootMargin: '180px 0px' })
      observer.observe(chapter!)
    }
    prepare()
    preference.addEventListener('change', prepare)
    return () => {
      stop()
      preference.removeEventListener('change', prepare)
    }
  }, [concept, still])

  const active = status === 'ready' && !still
  return <section className="concept-shelter" id="shelter" aria-labelledby="shelter-title">
    <div className="shelter-introduction">
      <p>The Shelter</p>
      <h2 id="shelter-title">More than a roof.</h2>
      <p>A home can begin with a familiar view, a place to sit and someone to share it with.</p>
    </div>
    <div className="shelter-traverse" ref={region} data-traverse={active || (walked && still) ? 'walk' : undefined}>
      <figure className="shelter-stage" data-render={active ? 'webgl' : 'still'}>
        <div className="shelter-image" role="img" aria-label="A path through layered foothills leads to an open timber doorway and benches beneath trees.">
          <picture aria-hidden="true">
            <source media="(max-width: 520px)" srcSet={`${posterRoot}/shelter-poster-wide-531.webp`} />
            <img src={`${posterRoot}/shelter-panorama-1531.webp`} width={1531} height={323} loading="lazy" alt="" />
          </picture>
          <div className="shelter-canvas" ref={host} aria-hidden="true" />
          <div className="shelter-scene-cue" aria-hidden="true">
            <span className="shelter-beat" data-beat="1">The foothills</span>
            <span className="shelter-beat" data-beat="2">An open door</span>
            <span className="shelter-beat" data-beat="3">A place to sit</span>
            <span className="shelter-scale"><span data-shelter-progress /></span>
          </div>
        </div>
        <figcaption>
          <span>Concept illustration · The Shelter</span>
          {(active || still) && <button type="button" aria-pressed={still} onClick={() => setStill(!still)}>Still illustration</button>}
        </figcaption>
      </figure>
    </div>
  </section>
}
