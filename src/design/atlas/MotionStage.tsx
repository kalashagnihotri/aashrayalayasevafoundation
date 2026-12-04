'use client'

import { useContext, useEffect, useRef } from 'react'
import { MotionPermission } from '../journey/motion-permission'

const scenes = {
  branch: () => import('./sequences').then(module => module.branchSequence),
  shelter: () => import('./threshold-world').then(module => module.thresholdSequence),
  collage: () => import('./sequences').then(module => module.collageSequence),
}

export function MotionStage({ scene, id, children }: {
  scene: keyof typeof scenes
  id: string
  children: React.ReactNode
}) {
  const enabled = useContext(MotionPermission)
  const section = useRef<HTMLElement>(null)

  useEffect(() => {
    const root = section.current
    if (!root || !enabled) return
    const media = matchMedia('(min-width: 850px) and (min-height: 540px)')
    let observer: IntersectionObserver | undefined
    let teardown: (() => void) | undefined
    let version = 0

    function update() {
      const attempt = ++version
      observer?.disconnect()
      teardown?.()
      teardown = undefined
      if (!root) return
      delete root.dataset.story
      delete root.dataset.progress
      if (!media.matches) return

      if (scene !== 'shelter') root.dataset.story = 'active'
      const init = () => {
        observer?.disconnect()
        scenes[scene]().then(mount => {
          if (version !== attempt) return
          teardown = mount(root)
        }).catch(() => {
          if (version === attempt) {
            delete root.dataset.story
            root.dataset.view = 'still'
          }
        })
      }

      if (scene === 'shelter') {
        observer = new IntersectionObserver(entries => {
          if (entries.some(entry => entry.isIntersecting)) init()
        }, { rootMargin: '720px 0px' })
        observer.observe(root)
      } else {
        init()
      }
    }

    update()
    media.addEventListener('change', update)
    return () => {
      ++version
      media.removeEventListener('change', update)
      observer?.disconnect()
      teardown?.()
      delete root.dataset.story
      delete root.dataset.progress
    }
  }, [enabled, scene])

  return <section ref={section} className={`atlas-scene atlas-${scene}`} id={id} aria-labelledby={`${id}-heading`} data-scene={scene}>
    {children}
  </section>
}
