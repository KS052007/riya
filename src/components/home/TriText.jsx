import { Reveal, SplitLines } from '../../motion'

// Reference "tri-text": three caps sentences set off-grid in a zig-zag
// (col 3/span 4 → col 6/span 5 → col 3/span 4), each line materialising
// with its own random duration.
const SENTENCES = [
  'We build cutting-edge projects together, in the open.',
  'We host hackathons, ideathons & build nights for every level.',
  'We share what we learn — from first steps in code to deep dives in AI.',
]

export default function TriText() {
  return (
    <section className="tri-text" data-theme="light" aria-label="What we do">
      <div className="container">
        <Reveal className="tri-text__label t-label" simple>What we do</Reveal>
        <div className="tri-text__grid u-grid">
          {SENTENCES.map((text, i) => (
            <SplitLines key={i} as="p" mode="lines" className={`tri-text__line tri-text__line--${i + 1} t-caps`} delay={i * 0.25}>
              {text}
            </SplitLines>
          ))}
        </div>
      </div>
    </section>
  )
}
