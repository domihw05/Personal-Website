import { env } from 'node:process'
import { getPosterFilm } from '../src/data/filmPosterIds.js'

const imageOrigin = 'https://image.tmdb.org'
const posterPath = /^\/[A-Za-z0-9_-]+\.(?:jpg|png|webp)$/
const normalize = (title) => title.normalize('NFKD').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '')

function matchPoster(results, { title, year }) {
  const name = normalize(title)
  const matches = results.filter((result) => result?.release_date?.slice(0, 4) === String(year) &&
    [result.title, result.original_title].some((value) => typeof value === 'string' && normalize(value) === name))
  if (matches.length !== 1 || !posterPath.test(matches[0].poster_path)) return null
  return new URL(`/t/p/w185${matches[0].poster_path}`, imageOrigin).href
}

export default {
  async fetch(request) {
    if (request.method !== 'GET') {
      return new Response(null, { status: 405, headers: { Allow: 'GET' } })
    }

    // Public lookups are limited to the deployed film log, not arbitrary searches.
    const id = /^\?id=([A-Za-z0-9]{1,24})$/.exec(new URL(request.url).search)?.[1]
    const film = id && getPosterFilm(id)
    if (!film) return new Response(null, { status: 404 })

    const token = env.TMDB_READ_ACCESS_TOKEN?.trim()
    const unavailable = () => new Response(null, { status: 503, headers: { 'Cache-Control': 'no-store' } })
    if (!token) return unavailable()

    const url = new URL('https://api.themoviedb.org/3/search/movie')
    url.search = new URLSearchParams({ query: film.title, year: String(film.year) })
    try {
      const response = await fetch(url, {
        headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
        redirect: 'error',
        signal: AbortSignal.timeout(4500),
      })
      if (!response.ok) return unavailable()
      const { results } = await response.json()
      if (!Array.isArray(results)) return unavailable()
      const image = matchPoster(results, film)
      if (!image) {
        return new Response(null, { status: 404, headers: { 'Cache-Control': 'public, max-age=600, s-maxage=86400' } })
      }
      return new Response(null, {
        status: 307,
        headers: { Location: image, 'Cache-Control': 'public, max-age=86400, s-maxage=604800' },
      })
    } catch {
      return unavailable()
    }
  },
}
