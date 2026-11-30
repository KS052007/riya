import { useRef, useState } from 'react'
import { ScrollTrigger, useGSAP } from '../../lib/gsap'
import { SplitLines, SplitTitle, env } from '../../motion'

const LINES = ['Where', 'curiosity', 'meets', 'code']

// Reference P6, the sticky "stage": one 100svh scene held across a tall
// track. Step 1 develops the plate, step 2 condenses the title (and lets it
// drift away), step 3 brings in the captions, and finally a light curtain
// rises and hands over to the next (light) chapter.
export default function AboutStage() {
  const sectionRef = useRef(null)
  const [step, setStep] = useState(0)
  const [theme, setTheme] = useState('dark')

  useGSAP(() => {
    const section = sectionRef.current
    if (!section) return
    const plate = section.querySelector('.about-stage__plate')
    const curtain = section.querySelector('.about-stage__curtain')
    const set = (p) => {
      const develop = Math.min(1, p / 0.28)
      plate.style.setProperty('--p', env.reduced ? 1 : develop.toFixed(3))
      const c = Math.max(0, (p - 0.82) / 0.18)
      curtain.style.transform = `scaleY(${c.toFixed(3)})`
      setTheme(c > 0.5 ? 'light' : 'dark')
      setStep(p < 0.22 ? 0 : p < 0.56 ? 1 : p < 0.86 ? 2 : 3)
    }
    ScrollTrigger.create({
      trigger: section,
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: (self) => set(self.progress),
      onRefresh: (self) => set(self.progress),
    })
  }, { scope: sectionRef })

  return (
    <section ref={sectionRef} className="about-stage" data-theme={theme} aria-labelledby="about-title">
      <div className="about-stage__sticky">
        <p className="about-stage__eyebrow t-label container">About us — What is Binary Minds?</p>

        <figure className="about-stage__plate" style={{ '--develop-contrast': 6 }}>
          <img src="/7587df77ef521cf98057d0028ee983f1.gif" alt="Pixel-art laptop greeting the world" loading="lazy" />
          <span className="about-stage__veil" aria-hidden="true" />
        </figure>

        <h2 id="about-title" className="about-stage__title t-h1">
          {LINES.map((word, i) => (
            <SplitTitle
              key={word}
              as="span"
              className={`about-stage__line about-stage__line--${i + 1}`}
              active={step >= 1 && step < 3}
              translate={i < 2 ? -30 : 30}
              spacing="0.3em"
              duration={1.5}
            >
              {word}
            </SplitTitle>
          ))}
        </h2>

        <div className="about-stage__caption about-stage__caption--a">
          <SplitLines as="p" className="t-caps" active={step >= 2}>
            Binary Minds is a passionate community of developers, innovators, and tech enthusiasts.
            We collaborate on cutting-edge projects, host hackathons, and share knowledge to push the
            boundaries of what&rsquo;s possible.
          </SplitLines>
        </div>
        <div className="about-stage__caption about-stage__caption--b">
          <SplitLines as="p" className="t-caps" active={step >= 2}>
            Whether you are a beginner taking your first steps in coding or a seasoned pro looking for
            new challenges, you&rsquo;ll find a place here to learn, build, and grow together.
          </SplitLines>
        </div>

        <div className="about-stage__curtain" aria-hidden="true" />
      </div>
    </section>
  )
}
