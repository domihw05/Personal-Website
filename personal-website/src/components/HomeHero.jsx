import matchPhoto from '../assets/Soccer Gallery Optimized/12-match.jpg'
import matchPhotoLarge from '../assets/optimized/night-match-2400.jpg'
import { Link } from 'react-router-dom'
import { soccerAllAmerica } from '../data/siteContent'

export default function HomeHero() {
  return (
    <section className="hero-story" aria-labelledby="home-title">
      <div className="hero-panel">
        <div className="hero-photo">
          <img
            src={matchPhoto}
            srcSet={`${matchPhoto} 1800w, ${matchPhotoLarge} 2400w`}
            sizes="(max-width: 720px) 100vw, 73vw"
            alt="Dominic Hoar-Weiler running with the ball in a night match at Carnegie Mellon"
            fetchPriority="high"
          />
        </div>
        <div className="hero-copy">
          <p className="eyebrow hero-status">Carnegie Mellon · Student-athlete</p>
          <h1 id="home-title">
            Dominic <span>Hoar-Weiler</span>
          </h1>
          <ul className="hero-credentials" aria-label="Soccer credentials">
            <li>Carnegie Mellon men&apos;s soccer captain</li>
            <li>
              <Link to={`/soccer#${soccerAllAmerica.athletic.id}`}>{soccerAllAmerica.athletic.title}</Link>
            </li>
            <li><a href={soccerAllAmerica.academic.url}>{soccerAllAmerica.academic.years} {soccerAllAmerica.academic.title}</a></li>
          </ul>
          <div className="hero-actions">
            <a href="#work" className="hero-work-link">
              View selected work <span aria-hidden="true">↓</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}
