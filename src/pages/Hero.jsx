import { useEffect, useState } from 'react'
import PageTransition from '../components/PageTransition'
import HomeHero from '../components/home/HomeHero'
import AboutStage from '../components/home/AboutStage'
import TriText from '../components/home/TriText'
import MindsChapter from '../components/home/MindsChapter'
import NextDoors from '../components/home/NextDoors'
import { ShaderWipe } from '../motion'
import { fetchMinds } from '../lib/sanity'
import { driveImageSource, fetchProjects, projectImageSource } from '../lib/buildInPublic'
import './Home.css'

// Home: darkness → emergence (hero) → one idea held on a stage (about) →
// light chapter (what we do) → smoke wipe back to dark → the Minds →
// two doors out.
export default function Hero() {
  const [minds, setMinds] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const [projectImage, setProjectImage] = useState(null)

  useEffect(() => {
    let active = true
    fetchMinds()
      .then(list => { if (active) setMinds(list.slice(0, 8)) })
      .catch(() => { if (active) setError(true) })
      .finally(() => { if (active) setLoading(false) })
    fetchProjects()
      .then(projects => {
        if (!active) return
        const src = projects
          .map(p => projectImageSource(p.imageUrl, 1400) || driveImageSource(p.imageDriveUrl))
          .find(Boolean)
        if (src) setProjectImage(src)
      })
      .catch(() => {})
    return () => { active = false }
  }, [])

  return (
    <PageTransition className="page home">
      <HomeHero />
      <AboutStage />
      <TriText />
      <ShaderWipe from="#e0e1dd" to="#0d1b2a" fromTheme="light" toTheme="dark" track={220}>
        <div className="home-wipe container">
          <p className="t-label">Signal from noise</p>
          <p className="t-label">Chapter 02</p>
        </div>
      </ShaderWipe>
      <MindsChapter minds={minds} loading={loading} error={error} />
      <NextDoors projectImage={projectImage} />
    </PageTransition>
  )
}
