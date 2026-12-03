import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

export function stageJourney(root: HTMLDivElement) {
  root.dataset.motion = 'on'
  const context = gsap.context(() => {
    const arrival = root.querySelector<HTMLElement>('.journey-arrival')
    const purpose = root.querySelector<HTMLElement>('.journey-purpose')
    if (!arrival || !purpose) return

    const media = gsap.matchMedia()
    media.add({ compact: '(max-width: 740px)', wide: '(min-width: 741px)' }, ({ conditions }) => {
      const compact = conditions?.compact
      const windowStart = compact
        ? 'inset(35% 0% 0% 0% round 35% 0% 0% 0%)'
        : 'inset(11% 5% 7% 39% round 23% 1% 1% 1%)'
      const opening = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: { trigger: arrival, start: 'top top', end: 'bottom bottom', scrub: true },
      })
      opening
        .fromTo('.journey-lens', { clipPath: windowStart }, { clipPath: 'inset(0% 0% 0% 0% round 0% 0% 0% 0%)', duration: .72 }, 0)
        .fromTo('.journey-lens img', { scale: compact ? 1.04 : 1, y: 0, yPercent: compact ? 16 : 0 }, { scale: compact ? 1.16 : 1.27, y: 0, yPercent: 0, xPercent: compact ? -2 : -4, duration: 1 }, 0)
        .to('.journey-lens-veil', { opacity: .96, duration: .47 }, .34)
        .to('.journey-opening-title', { yPercent: -43, opacity: 0, duration: .37 }, .10)
        .to('.journey-opening-location', { y: -22, opacity: 0, duration: .30 }, .1)
        .fromTo('.journey-opening-next', { y: 42, opacity: 0, clipPath: 'inset(79% -5% -10% -5%)' }, { y: 0, opacity: 1, clipPath: 'inset(-12% -5% -10% -5%)', duration: .34 }, .42)
        .to('.journey-opening-next', { y: -7, duration: .24 }, .76)

      const care = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: { trigger: purpose, start: 'top top', end: 'bottom bottom', scrub: true },
      })
      care
        .fromTo('.journey-flower-petal', { rotation: -58, scale: .3, transformOrigin: '50% 84%' }, { rotation: 0, scale: 1, stagger: .035, duration: .46 }, .02)
        .fromTo('.journey-purpose-photo', { clipPath: 'inset(38% 22% 38% 22% round 42%)', scale: .9 }, { clipPath: 'inset(0% 0% 0% 0% round 49% 49% 0% 0%)', scale: 1, duration: .42 }, .07)
        .to('.journey-purpose-first', { yPercent: -36, opacity: 0, duration: .28 }, .33)
        .fromTo('.journey-purpose-next', { y: 52, opacity: 0, clipPath: 'inset(78% -4% -12% -4%)' }, { y: 0, opacity: 1, clipPath: 'inset(-12% -4% -12% -4%)', duration: .25 }, .53)
        .to('.journey-flower', { rotation: compact ? 13 : 26, scale: 1.06, duration: .55 }, .45)

      const shelter = root.querySelector('.journey-shelter')
      if (shelter) {
        gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: { trigger: shelter, start: 'top top', end: 'bottom bottom', scrub: true },
        })
          .fromTo('.journey-shelter-view', { clipPath: 'inset(7% 5% 7% 5% round 38% 38% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0% round 0% 0% 0% 0%)', duration: .58 }, 0)
          .to('.journey-ridge', { scale: compact ? 1.15 : 1.24, xPercent: compact ? -2 : -4, duration: 1 }, 0)
          .to('.journey-shelter-contours', { xPercent: -16, yPercent: 21, opacity: .08, duration: 1 }, 0)
          .to('.journey-shelter-intro', { y: -45, opacity: 0, duration: .33 }, .25)
          .fromTo('.journey-shelter-last', { y: 45, opacity: 0, clipPath: 'inset(76% -5% -12% -5%)' }, { y: 0, opacity: 1, clipPath: 'inset(-12% -5% -12% -5%)', duration: .27 }, .49)
      }

      const collage = root.querySelector('.journey-life')
      if (collage) {
        gsap.timeline({ scrollTrigger: { trigger: collage, start: 'top 80%', end: 'top 17%', scrub: true } })
          .fromTo('.journey-plate', { clipPath: 'inset(0% 0% 86% 0%)', yPercent: 16 }, { clipPath: 'inset(0% 0% 0% 0%)', yPercent: 0, stagger: .15, ease: 'power2.out' })
      }
      const invitation = root.querySelector('.journey-invitation')
      if (invitation) {
        gsap.fromTo('.journey-invitation-contours', { xPercent: -22, clipPath: 'inset(0% 100% 0% 0%)' }, {
          xPercent: 0, clipPath: 'inset(0% 0% 0% 0%)', ease: 'none',
          scrollTrigger: { trigger: invitation, start: 'top bottom', end: 'center center', scrub: true },
        })
      }
    })
    return () => media.revert()
  }, root)

  const prepare = requestAnimationFrame(() => ScrollTrigger.refresh())
  return () => {
    cancelAnimationFrame(prepare)
    context.revert()
    delete root.dataset.motion
    ScrollTrigger.refresh()
  }
}
