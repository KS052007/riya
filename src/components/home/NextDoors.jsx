import { Link } from 'react-router-dom'
import { DevelopImage, HoverSmoke, Reveal } from '../../motion'

// Reference "next" cards: two full-bleed doors, each with a frosted card
// inset, filling with ink smoke on hover.
export default function NextDoors({ projectImage }) {
  const doors = [
    {
      to: '/events',
      eyebrow: 'Next — Gatherings',
      title: <>Events <em>&amp;</em> ideathons</>,
      line: 'Briefs, rules, deadlines and verified results.',
      image: '/Ideathone.jpeg',
    },
    {
      to: '/build-in-public',
      eyebrow: 'Next — Open projects',
      title: <>Build <em>in</em> public</>,
      line: 'Pick a project, send a request, ship with the team.',
      image: projectImage || '/7587df77ef521cf98057d0028ee983f1.gif',
    },
  ]

  return (
    <section className="next-doors" data-theme="dark" aria-label="Where to next">
      {doors.map((door, i) => (
        <Link key={door.to} to={door.to} className="next-door">
          <DevelopImage src={door.image} alt="" className="next-door__media" veil="dark" start="top bottom" end="top 30%" />
          <Reveal className="next-door__card" index={i}>
            <HoverSmoke color="#08111a" opacity={0.78} />
            <span className="next-door__eyebrow t-label">{door.eyebrow}</span>
            <span className="next-door__bottom">
              <span className="next-door__title t-h3">{door.title}</span>
              <span className="next-door__line t-label">{door.line}</span>
            </span>
          </Reveal>
        </Link>
      ))}
    </section>
  )
}
