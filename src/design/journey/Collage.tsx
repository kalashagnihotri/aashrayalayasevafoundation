'use client'

import { Children, useEffect, useRef, useState } from 'react'

const captions = [
  { title: 'A conversation over tea', body: 'There is time to listen and be heard.' },
  { title: 'An afternoon in the garden', body: 'A familiar face can change the whole day.' },
  { title: 'A quiet place outside', body: 'A little room to spend the afternoon at your own pace.' },
]

export function Collage({ children }: { children: React.ReactNode }) {
  const collage = useRef<HTMLDivElement>(null)
  const [selected, setSelected] = useState(0)
  const [interacted, setInteracted] = useState(false)

  useEffect(() => {
    const root = collage.current
    if (!root) return
    const observer = new IntersectionObserver(entries => {
      const current = entries.find(entry => entry.isIntersecting && entry.intersectionRatio >= .65)
      if (!current || window.matchMedia('(min-width: 741px)').matches) return
      const index = Number((current.target as HTMLElement).dataset.plate)
      if (Number.isInteger(index)) setSelected(index)
    }, { root, threshold: .65 })
    root.querySelectorAll('[data-plate]').forEach(item => observer.observe(item))
    return () => observer.disconnect()
  }, [])

  function select(index: number) {
    setInteracted(true)
    setSelected(index)
    const root = collage.current
    if (!root || window.matchMedia('(min-width: 741px)').matches) return
    const plate = root.querySelector<HTMLElement>(`[data-plate="${index}"]`)
    if (plate) root.scrollTo({ left: plate.offsetLeft, behavior: 'instant' })
  }

  return <div className="journey-collage" data-selection={selected} data-interacted={interacted}>
    <div className="journey-plates" ref={collage} aria-label="Concept images of daily life" role="group" tabIndex={0}>
      {Children.map(children, (photo, index) => <div className="journey-plate" data-plate={index} data-selected={selected === index}>
        {photo}
        <button className="journey-plate-button" type="button" onClick={() => select(index)}
          aria-label={captions[index].title} aria-pressed={selected === index} />
      </div>)}
    </div>
    <div className="journey-collage-controls">
      <label>
        <span>Explore daily life</span>
        <small className="journey-collage-touch">Swipe the images or use the slider.</small>
        <small className="journey-collage-click">Select an image or use the slider.</small>
        <input type="range" min={0} max={2} step={1} value={selected}
          onChange={event => select(Number(event.currentTarget.value))}
          aria-valuetext={captions[selected].title} />
      </label>
      <p aria-live="polite"><strong>{captions[selected].title}</strong><span>{captions[selected].body}</span></p>
    </div>
  </div>
}
