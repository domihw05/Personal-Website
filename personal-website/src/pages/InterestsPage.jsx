import { useEffect, useMemo, useRef, useState } from 'react'
import odyssey from '../assets/interests/odyssey.jpg'
import projectHailMary from '../assets/interests/project-hail-mary.jpg'
import trialOfTheChicago7 from '../assets/interests/trial-of-the-chicago-7.jpg'
import bicycleThieves from '../assets/interests/bicycle-thieves.jpg'
import spiderManBrandNewDay from '../assets/interests/spider-man-brand-new-day.jpg'
import interstellar from '../assets/interests/interstellar.jpg'
import greenMile from '../assets/interests/green-mile.jpg'
import ghostwriter from '../assets/interests/ghostwriter.jpg'
import flickerInTheDark from '../assets/interests/flicker-in-the-dark.jpg'
import lastDevil from '../assets/interests/last-devil.jpg'
import unabomber from '../assets/interests/unabomber.jpg'
import theDink from '../assets/interests/the-dink.jpg'
import psychologyOfMoney from '../assets/interests/psychology-of-money.jpg'
import chopWoodCarryWater from '../assets/interests/chop-wood-carry-water.jpg'
import iAmWatchingYou from '../assets/interests/i-am-watching-you.jpg'
import theHousemaid from '../assets/interests/the-housemaid.jpg'
import shutoutPizza from '../assets/interests/shutout-pizza.jpg'
import unsolved from '../assets/interests/unsolved.jpg'
import darkMoonShallowSea from '../assets/interests/dark-moon-shallow-sea.jpg'
import noneOfThisIsTrue from '../assets/interests/none-of-this-is-true.jpg'
import thursdayMurderClub from '../assets/interests/the-thursday-murder-club.jpg'
import legacy from '../assets/interests/legacy-james-kerr.jpg'
import theBodyInTheLibrary from '../assets/interests/the-body-in-the-library.jpg'
import wakeUpDeadMan from '../assets/interests/wake-up-dead-man.jpg'
import frankenstein from '../assets/interests/frankenstein-2025.jpg'
import InterestHighlights from '../components/InterestHighlights'
import TravelMap from '../components/TravelMap'
import TeamList from '../components/TeamList'
import { sportsInterests } from '../data/siteContent'
import { sportsHonours } from '../data/sportsHonours'
import { getTrophyPhoto, trophyPhotoCredits } from '../data/trophyPhotos'
import library from '../data/interestLibrary.json'
import { searchInterestEntries } from '../data/interestSearch'
import { getFilmPosterPath } from '../data/filmPosterIds'
import { bookCoverSources } from '../data/bookCoverIds'
import {
  letterboxdFeedPath,
  letterboxdProfile,
  mergeFilmActivity,
  parseLetterboxdFeed,
} from '../data/letterboxd'

const shelfPreviewCount = 3
const catalogBatchSize = 24
const dateFormat = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeZone: 'UTC' })
const rankingPosters = {
  'The Odyssey|2026': odyssey,
  'Project Hail Mary|2026': projectHailMary,
  'The Trial of the Chicago 7|2020': trialOfTheChicago7,
  'Bicycle Thieves|1948': bicycleThieves,
  'Spider-Man: Brand New Day|2026': spiderManBrandNewDay,
  'Interstellar|2014': interstellar,
  'The Green Mile|1999': greenMile,
  'Unabomber|2026': unabomber,
  'The Dink|2026': theDink,
  'Wake Up Dead Man|2025': wakeUpDeadMan,
  'Frankenstein|2025': frankenstein,
}
const bookCovers = {
  'The Ghostwriter|Julie Clark': ghostwriter,
  'A Flicker in the Dark|Stacy Willingham': flickerInTheDark,
  'The Last Devil to Die|Richard Osman': lastDevil,
  'The Psychology of Money: Timeless Lessons on Wealth, Greed, and Happiness|Morgan Housel': psychologyOfMoney,
  'Chop Wood Carry Water: How to Fall In Love With the Process of Becoming Great|Joshua Medcalf': chopWoodCarryWater,
  'I Am Watching You|Teresa Driscoll': iAmWatchingYou,
  'The Housemaid|Freida McFadden': theHousemaid,
  'Soccer iQ Presents Shutout Pizza: Smarter Soccer Defending for Players and Coaches|Dan Blank': shutoutPizza,
  'Unsolved|David Ellis, James Patterson': unsolved,
  'Dark Moon, Shallow Sea|David R. Slayton': darkMoonShallowSea,
  'None of This Is True|Lisa Jewell': noneOfThisIsTrue,
  'The Thursday Murder Club|Richard Osman': thursdayMurderClub,
  'Legacy: What the All Blacks Can Teach Us About the Business of Life|James Kerr': legacy,
  'The Body in the Library|Agatha Christie': theBodyInTheLibrary,
}

function filmPosterSources(film) {
  const manual = rankingPosters[`${film.title}|${film.year}`]
  if (manual) return [manual, null]
  const lookup = getFilmPosterPath(film)
  return [film.posterUrl ?? lookup, film.posterUrl ? lookup : null]
}

function CoverImage({ image, fallback, width, height }) {
  if (!image) return null
  return (
    <img key={image} src={image} alt="" width={width} height={height} loading="lazy" decoding="async"
      referrerPolicy="no-referrer" onError={({ currentTarget }) => {
        if (fallback && currentTarget.getAttribute('src') !== fallback) {
          currentTarget.src = fallback
        } else {
          currentTarget.hidden = true
        }
      }} />
  )
}

function EntryArtwork({ entry, isBook }) {
  const manualBookCover = isBook && bookCovers[`${entry.title}|${entry.author}`]
  const [image, fallback] = isBook
    ? (manualBookCover ? [manualBookCover, null] : bookCoverSources(entry))
    : filmPosterSources(entry)

  return (
    <span className="interest-entry-art" aria-hidden="true">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3">
        {isBook
          ? <path d="M5 5.5a2 2 0 0 1 2-2h12v17H7a2 2 0 0 1-2-2zm0 12.5a2 2 0 0 1 2-2h12M9 8h6m-6 3h6" />
          : <path d="M3.5 4.5h17v15h-17zm4 0v15m9-15v15m-13-10h4m9 0h4m-17 5h4m9 0h4" />}
      </svg>
      <CoverImage image={image} fallback={fallback} width={48} height={72} />
    </span>
  )
}

function entryDate({ watchedOn, ratedOn, finishedOn }) {
  return watchedOn || finishedOn || ratedOn || ''
}

function displayDate(value) {
  return dateFormat.format(new Date(`${value}T00:00:00Z`))
}

function compareRecency(first, second) {
  return entryDate(second).localeCompare(entryDate(first)) || first.title.localeCompare(second.title)
}

function compareRatings(first, second) {
  return (second.rating ?? -1) - (first.rating ?? -1) || compareRecency(first, second)
}

function EntryRating({ rating }) {
  if (rating == null) return null

  return (
    <span className="interest-rating" role="img" aria-label={`Rated ${rating} out of 5`}>
      <span aria-hidden="true">★ {rating}</span>
    </span>
  )
}

function InterestEntry({ entry, isBook }) {
  const date = entryDate(entry)

  return (
    <li className="interest-entry-with-art">
      <EntryArtwork entry={entry} isBook={isBook} />
      <div className="interest-entry-main">
        <p className="interest-entry-title">
          {entry.url ? <a href={entry.url}>{entry.title}</a> : entry.title}
          {entry.year && <span className="interest-entry-year">{entry.year}</span>}
        </p>
        {(entry.author || date) && (
          <p className="interest-entry-meta">
            {entry.author && <span>{entry.author}</span>}
            {date && (
              <time dateTime={date}>
                {entry.watchedOn ? 'Watched' : entry.finishedOn ? 'Finished' : 'Rated'} {displayDate(date)}
              </time>
            )}
          </p>
        )}
      </div>
      <EntryRating rating={entry.rating} />
    </li>
  )
}

function RankedFilm({ film, rank }) {
  const [poster, fallback] = filmPosterSources(film)

  return (
    <li className="interest-ranking-row">
      <span className="interest-rank" aria-hidden="true">{String(rank).padStart(2, '0')}</span>
      <span className="interest-ranking-poster" aria-hidden="true">
        <svg viewBox="0 0 20 20" fill="none" stroke="currentColor">
          <rect x="3" y="4" width="14" height="12" rx="1" />
          <path d="M7 4v12m6-12v12M3 8h4m-4 4h4m6-4h4m-4 4h4" />
        </svg>
        <CoverImage image={poster} fallback={fallback} width={40} height={60} />
      </span>
      <p className="interest-ranking-film">
        {film.url ? <a href={film.url}>{film.title}</a> : film.title}
      </p>
      <EntryRating rating={film.rating} />
    </li>
  )
}

function AnnualFilmRanking({ films }) {
  const year = new Date().getFullYear()
  const ranked = films
    .filter((film) => film.rating != null && film.watchedOn?.startsWith(`${year}-`))
    .sort(compareRatings)
    .slice(0, 5)

  return (
    <section className="interest-ranking" aria-labelledby="interest-ranking-title">
      <div className="interest-ranking-intro">
        <p className="eyebrow">Year in film</p>
        <h2 id="interest-ranking-title">Top 5 films of {year}</h2>
      </div>
      {ranked.length ? (
        <ol className="interest-ranking-list" role="list">
          {ranked.map((film, index) => (
            <RankedFilm key={`${film.title}-${film.year}`} film={film} rank={index + 1} />
          ))}
        </ol>
      ) : <p className="interest-ranking-empty">No rated watches logged yet this year.</p>}
    </section>
  )
}

function InterestCatalog({ id, title, entries }) {
  const dialog = useRef(null)
  const scrollArea = useRef(null)
  const moreButton = useRef(null)
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [limit, setLimit] = useState(catalogBatchSize)
  const isBook = id === 'books'
  const matches = useMemo(() => open ? searchInterestEntries(entries, query) ?? entries : [], [entries, open, query])
  const visible = matches.slice(0, limit)
  const hasMore = limit < matches.length

  useEffect(() => {
    if (!hasMore || !scrollArea.current || !moreButton.current || typeof IntersectionObserver === 'undefined') return
    let observing = true
    const observer = new IntersectionObserver(([entry]) => {
      if (!observing || !entry?.isIntersecting || entry.target.matches(':focus')) return
      observer.disconnect()
      setLimit((current) => Math.max(current, limit + catalogBatchSize))
    }, { root: scrollArea.current, rootMargin: '0px 0px 160px' })
    observer.observe(moreButton.current)
    return () => {
      observing = false
      observer.disconnect()
    }
  }, [hasMore, limit, query])

  function openCatalog() {
    setQuery('')
    setLimit(catalogBatchSize)
    dialog.current.showModal()
    setOpen(true)
  }

  function searchCatalog(event) {
    setQuery(event.target.value)
    setLimit(catalogBatchSize)
    if (scrollArea.current) scrollArea.current.scrollTop = 0
  }

  return (
    <>
      <button className="interest-catalog-open" type="button" aria-haspopup="dialog"
        aria-controls={`${id}-catalog`} onClick={openCatalog}>
        See all {id} <span aria-hidden="true">↗</span>
      </button>
      <dialog ref={dialog} id={`${id}-catalog`} className="interest-catalog"
        aria-labelledby={`${id}-catalog-title`} onClose={() => setOpen(false)}>
        <header className="interest-catalog-header">
          <div>
            <p className="eyebrow">Full log</p>
            <h2 id={`${id}-catalog-title`}>{title}</h2>
          </div>
          <button className="interest-catalog-close" type="button" onClick={() => dialog.current.close()}>
            Close <span aria-hidden="true">×</span>
          </button>
        </header>
        {open && (
          <div className="interest-catalog-body" ref={scrollArea}>
            <div className="interest-search interest-catalog-search">
              <label htmlFor={`${id}-catalog-search`}>Find a {isBook ? 'book' : 'film'}</label>
              <input id={`${id}-catalog-search`} type="search"
                placeholder={isBook ? 'Title or author' : 'Title or release year'}
                value={query} onChange={searchCatalog}
                aria-controls={`${id}-catalog-grid`} />
            </div>
            <p className="interest-search-status" role="status">
              {matches.length === 0 ? `No matching ${id}.` : `${matches.length} of ${entries.length} ${id}`}
            </p>
            <ul className="interest-catalog-grid" id={`${id}-catalog-grid`} role="list">
              {visible.map((entry, index) => (
                <li key={`${entry.title}-${entry.year ?? entry.author}-${index}`}>
                  <EntryArtwork entry={entry} isBook={isBook} />
                  <p className="interest-entry-title">
                    {entry.url ? <a href={entry.url}>{entry.title}</a> : entry.title}
                  </p>
                  <p className="interest-catalog-meta">{isBook ? entry.author : entry.year}</p>
                  <EntryRating rating={entry.rating} />
                </li>
              ))}
            </ul>
            {hasMore && (
              <button ref={moreButton} className="interest-catalog-open" type="button"
                aria-controls={`${id}-catalog-grid`}
                onClick={() => setLimit((current) => current + catalogBatchSize)}>
                Load more {id}
              </button>
            )}
          </div>
        )}
      </dialog>
    </>
  )
}

function InterestShelf({ id, title, entries, source }) {
  const [query, setQuery] = useState('')
  const sorted = useMemo(() => [...entries].sort(compareRecency), [entries])
  const matches = searchInterestEntries(sorted, query)
  const visible = matches ?? sorted.slice(0, shelfPreviewCount)

  return (
    <section className="interest-shelf" aria-labelledby={`${id}-title`}>
      <header className="interest-shelf-header">
        <div>
          <h2 id={`${id}-title`}>{title}</h2>
          <p>{entries.length} logged</p>
        </div>
        {source}
      </header>

      <div className="interest-search">
        <label htmlFor={`${id}-search`}>Search all {id}</label>
        <input
          id={`${id}-search`}
          type="search"
          placeholder={id === 'books' ? 'Title or author' : 'Title or release year'}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          aria-controls={`${id}-results`}
        />
      </div>

      <div id={`${id}-results`}>
        <p className="interest-search-status" role="status">
          {matches === null
            ? (visible.length ? `Showing ${visible.length} most recent` : `No ${id} logged yet`)
            : (matches.length ? `${matches.length} ${matches.length === 1 ? 'match' : 'matches'}` : `No matching ${id}. Try another search.`)}
        </p>
        {visible.length > 0 && (
          <ul className="interest-entries">
            {visible.map((entry, index) => (
              <InterestEntry key={`${entry.title}-${entry.year ?? entry.author}-${index}`}
                entry={entry} isBook={id === 'books'} />
            ))}
          </ul>
        )}
      </div>
      {entries.length > 0 && <InterestCatalog id={id} title={title} entries={sorted} />}
    </section>
  )
}

function TrophyArtwork({ photo }) {
  return (
    <div className="trophy-stage">
      {photo ? (
        <img src={photo.src} alt={photo.alt} width="390" height="390" loading="lazy" decoding="async" />
      ) : (
        <span className="trophy-archive-mark">No trophy photo</span>
      )}
    </div>
  )
}

function TrophyCabinet({ teams }) {
  const cabinetTeams = teams.filter(team => sportsHonours[team.id])
  const trophies = cabinetTeams.flatMap(team => sportsHonours[team.id].timeline.flatMap(
    ([year, titles]) => titles.map(title => ({ year, title, team })),
  )).sort((a, b) => a.year - b.year || a.team.name.localeCompare(b.team.name) || a.title.localeCompare(b.title))
  const [first] = trophies
  const last = trophies.at(-1)

  return (
    <section className="trophy-cabinet" aria-labelledby="trophy-cabinet-title">
      <header className="trophy-cabinet-header">
        <div>
          <h3 id="trophy-cabinet-title">Trophy cabinet</h3>
          <p>Championships and cups, oldest to newest.</p>
        </div>
        <p className="trophy-case-count">{trophies.length} titles <span aria-hidden="true">·</span> {first.year}–{last.year}</p>
      </header>

      <div className="trophy-case">
        <ol className="trophy-grid" role="list">
          {trophies.map(({ year, title, team }) => {
            const photo = getTrophyPhoto(title)
            return (
              <li key={`${team.id}-${year}-${title}`}>
                <TrophyArtwork photo={photo} />
                <div className="trophy-card-caption">
                  <time dateTime={String(year)}>{year}</time>
                  <h4>{title}</h4>
                  <p className="trophy-card-team">
                    <img src={team.logo} alt="" width="18" height="18" loading="lazy" decoding="async" />
                    <span>{team.name}</span>
                  </p>
                </div>
              </li>
            )
          })}
        </ol>
      </div>
      <details className="trophy-case-notes">
        <summary>Records and photo credits</summary>
        <p>Years refer to the title season. The modern CFP and World Series trophies represent every title in their respective competitions, including wins before those designs were introduced.</p>
        <div className="trophy-case-sources">
          {cabinetTeams.flatMap(team => sportsHonours[team.id].sources).map(([label, href]) => <a key={href} href={href}>{label}</a>)}
        </div>
        <ul className="trophy-photo-credits">
          {trophyPhotoCredits.map(({ label, href, author, license, licenseUrl, edits = 'background removed and resized' }) => (
            <li key={href}><a href={href}>{label}</a> · {author}{license && <> · <a href={licenseUrl}>{license}</a></>} · {edits}</li>
          ))}
        </ul>
      </details>
    </section>
  )
}

function SportsInterests() {
  const { title, teams, image, imageAlt, photoCredit } = sportsInterests

  return (
    <section className="interest-topic home-spread" id="sports" aria-labelledby="sports-title">
      <div>
        <h2 id="sports-title">{title}</h2>
        <TeamList teams={teams} />
      </div>
      <figure className="home-photo">
        <div className="home-photo-frame interest-sports-photo">
          <img src={image} alt={imageAlt} loading="lazy" decoding="async" />
        </div>
        <figcaption>{photoCredit}</figcaption>
      </figure>
      <TrophyCabinet teams={teams} />
    </section>
  )
}

export default function InterestsPage() {
  const [films, setFilms] = useState(library.films)

  useEffect(() => {
    const controller = new AbortController()
    async function refreshFilms() {
      try {
        const response = await fetch(letterboxdFeedPath, { signal: controller.signal })
        if (!response.ok) return
        const recent = parseLetterboxdFeed(await response.text())
        if (!controller.signal.aborted && recent.length) setFilms(mergeFilmActivity(library.films, recent))
      } catch {
        // The imported library remains available when the public feed is unreachable.
      }
    }
    refreshFilms()
    return () => controller.abort()
  }, [])

  return (
    <main className="site-shell page-shell interest-page">
      <section className="interest-intro" aria-labelledby="interests-title">
        <div>
          <p className="eyebrow">Interests</p>
          <h1 id="interests-title">Off the clock.</h1>
        </div>
        <div>
          <p className="interest-lead">What I watch and read, where I’ve been, and who I root for.</p>
          <nav className="interest-section-links" aria-label="On this page">
            <a className="interest-jump" href="#interest-library">Film &amp; book log</a>
            <a className="interest-jump" href="#travel">Travel</a>
            <a className="interest-jump" href="#sports">Sports</a>
          </nav>
        </div>
      </section>

      <InterestHighlights films={films} books={library.books} />

      <AnnualFilmRanking films={films} />

      <section id="interest-library" className="interest-library" aria-label="Full film and book log" tabIndex={-1}>
        <div className="interest-shelves">
          <InterestShelf
            id="films"
            title="Films"
            entries={films}
            source={<a className="interest-source" href={letterboxdProfile}>Letterboxd <span aria-hidden="true">↗</span></a>}
          />
          <InterestShelf
            id="books"
            title="Books"
            entries={library.books}
            source={
              <p className="interest-source">
                StoryGraph
                <time dateTime={library.booksImportedOn}>Imported {displayDate(library.booksImportedOn)}</time>
              </p>
            }
          />
        </div>
        <p className="interest-poster-credit">
          <a href="https://www.themoviedb.org">
            <img src="/tmdb-logo.svg" alt="The Movie Database" width="34" height="24" />
          </a>
          This product uses the TMDB API but is not endorsed or certified by TMDB.
          <a href="https://commons.wikimedia.org/wiki/File:Tmdb.new.logo.svg">Logo credit</a>
        </p>
        <p className="interest-poster-credit">
          <span>Additional book covers from <a href="https://openlibrary.org/">Open Library</a>.</span>
        </p>
      </section>
      <TravelMap />
      <SportsInterests />
    </main>
  )
}
