import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import gsap, { ScrollTrigger, useGSAP } from '../../lib/gsap'
import { urlFor } from '../../lib/sanity'
import { ArrowLink, ClipReveal, Parallax, SplitLines, env, useDomReady } from '../../motion'

const PHRASES = [
  'Where curiosity meets code.',
  'In-depth explorations of AI, ML & beyond.',
  'Crafted by the community, for the community.',
  'Ideas that push boundaries.',
  'Research, tutorials & real-world insights.',
]

const FLOATS = [
  { cls: 'mf--1', shape: 'circle', ratio: '1 / 1', parallax: ['60%', '-80%'] },
  { cls: 'mf--2', shape: 'inset', ratio: '576 / 244', parallax: ['100%', '-100%'] },
  { cls: 'mf--3', shape: 'inset', ratio: '688 / 192', parallax: ['40%', '-60%'] },
  { cls: 'mf--4', shape: 'inset', ratio: '3 / 4', parallax: ['120%', '-120%'] },
]

const formatDate = (iso) => (iso
  ? new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
  : 'Draft')

// Reference P3: a spaced uppercase word, each letter its own flex item,
// fading in at random over 1.6s power2.inOut, with clipped image slivers
// floating around it on parallax.
function FancyTitle({ word, images }) {
  const ref = useRef(null)
  const { ready } = useDomReady()

  useGSAP(() => {
    const el = ref.current
    if (!el || !ready) return
    const letters = el.querySelectorAll('.fancy__letter')
    if (env.reduced) { gsap.set(letters, { opacity: 1 }); return }
    gsap.fromTo(letters, { opacity: 0 }, {
      opacity: 1,
      duration: 1.6,
      ease: 'power2.inOut',
      stagger: { each: 0.1, from: 'random' },
      scrollTrigger: { trigger: el, start: 'top 90%', once: true },
    })
  }, { dependencies: [ready], scope: ref })

  return (
    <div className="fancy">
      <div className="fancy__floats" aria-hidden="true">
        {images.slice(0, 4).map((src, i) => (
          <Parallax key={src + i} className={`fancy__float ${FLOATS[i].cls}`} from={FLOATS[i].parallax[0]} to={FLOATS[i].parallax[1]}>
            <ClipReveal src={src} shape={FLOATS[i].shape} ratio={FLOATS[i].ratio} delay={i * 0.15} />
          </Parallax>
        ))}
      </div>
      <h2 ref={ref} className="fancy__word t-h1" aria-label={word}>
        {word.split('').map((ch, i) => (
          <span key={i} className="fancy__letter" aria-hidden="true">{ch}</span>
        ))}
      </h2>
    </div>
  )
}

function RotatingPhrase() {
  const [index, setIndex] = useState(0)
  useEffect(() => {
    if (env.reduced) return undefined
    const id = setInterval(() => setIndex(i => (i + 1) % PHRASES.length), 4200)
    return () => clearInterval(id)
  }, [])
  return (
    <p className="minds-chapter__phrase t-lead" aria-live="polite">
      <SplitLines key={index} as="span" trigger="mount" className="minds-chapter__phrase-inner">
        {PHRASES[index]}
      </SplitLines>
    </p>
  )
}

// Reference P13: a list of large uppercase titles; hovering dims the others
// and a preview follows the pointer's Y (lerp eases from 1 to .1 on first move),
// revealed with a left→right clip wipe while its image scales 1.1 → .9.
function PreviewList({ minds }) {
  const listRef = useRef(null)
  const previewRef = useRef(null)
  const [hovered, setHovered] = useState(null)
  const state = useRef({ y: 0, target: 0, lerp: 1, raf: null })

  useEffect(() => {
    const list = listRef.current
    const preview = previewRef.current
    if (!list || !preview || env.touch) return undefined
    const s = state.current
    let lerpTween = null
    const onMove = (e) => {
      const r = list.getBoundingClientRect()
      s.target = Math.min(Math.max(e.clientY - r.top, 0), r.height)
    }
    const onEnter = (e) => {
      onMove(e)
      s.y = s.target
      s.lerp = 1
      lerpTween?.kill()
      lerpTween = gsap.to(s, { lerp: 0.1, duration: 0.6, ease: 'power2.out' })
    }
    const tick = () => {
      s.y += (s.target - s.y) * s.lerp
      preview.style.setProperty('--mouse-y', `${s.y.toFixed(1)}px`)
    }
    list.addEventListener('pointermove', onMove)
    list.addEventListener('pointerenter', onEnter)
    gsap.ticker.add(tick)
    return () => {
      list.removeEventListener('pointermove', onMove)
      list.removeEventListener('pointerenter', onEnter)
      gsap.ticker.remove(tick)
      lerpTween?.kill()
    }
  }, [minds.length])

  return (
    <div className="preview-list" onPointerLeave={() => setHovered(null)}>
      <ul ref={listRef} className={`preview-list__items${hovered !== null ? ' is-hovering' : ''}`}>
        {minds.map((mind, i) => {
          const slug = mind.slug?.current
          const cat = mind.categories?.[0]
          const thumb = mind.mainImage ? urlFor(mind.mainImage).width(240).height(160).url() : null
          return (
            <li key={mind._id} className={`preview-list__item${hovered === i ? ' is-active' : ''}`}>
              <Link
                to={slug ? `/minds/${slug}` : '/minds'}
                className="preview-list__link"
                onPointerEnter={() => setHovered(i)}
                onFocus={() => setHovered(i)}
                onBlur={() => setHovered(null)}
              >
                <span className="preview-list__meta t-label">
                  <span>{String(i + 1).padStart(2, '0')}</span>
                  <span>{formatDate(mind.publishedAt)}</span>
                  {mind.authorName && <span>{mind.authorName.trim()}</span>}
                  {cat && <span>{cat}</span>}
                </span>
                <span className="preview-list__title t-h4">{mind.title}</span>
                {thumb && <img className="preview-list__thumb" src={thumb} alt="" loading="lazy" />}
              </Link>
            </li>
          )
        })}
      </ul>
      <div ref={previewRef} className={`preview-list__preview${hovered !== null ? ' is-visible' : ''}`} aria-hidden="true">
        {minds.map((mind, i) => (
          <div key={mind._id} className={`preview-list__frame${hovered === i ? ' is-active' : ''}`}>
            {mind.mainImage
              ? <img src={urlFor(mind.mainImage).width(560).height(700).url()} alt="" loading="lazy" />
              : <span className="preview-list__fallback t-h3">{(mind.title || 'BM').slice(0, 2)}</span>}
          </div>
        ))}
      </div>
    </div>
  )
}

export default function MindsChapter({ minds, loading, error }) {
  const images = minds.filter(m => m.mainImage).map(m => urlFor(m.mainImage).width(900).url())
  const sectionRef = useRef(null)
  useEffect(() => { if (!loading) ScrollTrigger.refresh() }, [loading])

  return (
    <section ref={sectionRef} className="minds-chapter" data-theme="dark" aria-labelledby="minds-chapter-title">
      <div className="container">
        <p className="t-label minds-chapter__label" id="minds-chapter-title">Chapter 02 — Our Minds</p>
        <FancyTitle word="MINDS" images={images} />
        <RotatingPhrase />

        <div className="minds-chapter__list">
          <div className="minds-chapter__list-head">
            <p className="t-label">Latest editions</p>
            <ArrowLink to="/minds">All Minds</ArrowLink>
          </div>
          {loading && <p className="minds-chapter__state t-caps">Fetching the latest minds…</p>}
          {!loading && error && <p className="minds-chapter__state t-caps">The archive is resting. Try again shortly.</p>}
          {!loading && !error && minds.length === 0 && <p className="minds-chapter__state t-caps">The first editions are being written.</p>}
          {!loading && minds.length > 0 && <PreviewList minds={minds} />}
        </div>
      </div>
    </section>
  )
}
