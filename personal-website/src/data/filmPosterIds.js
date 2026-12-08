import library from './interestLibrary.json' with { type: 'json' }
import { filmKey } from './letterboxd.js'

function archiveId(url) {
  return /^https:\/\/boxd\.it\/([A-Za-z0-9]{1,24})$/.exec(url ?? '')?.[1]
}

const idsByFilm = new Map()
const filmsById = new Map()

for (const film of library.films) {
  const id = archiveId(film.url)
  if (!id || !Number.isInteger(film.year)) continue
  idsByFilm.set(filmKey(film), id)
  filmsById.set(id, { title: film.title, year: film.year })
}

export function getPosterFilm(id) {
  return filmsById.get(id)
}

export function getFilmPosterPath(film) {
  const id = idsByFilm.get(filmKey(film))
  return id ? `/api/film-poster?id=${id}` : null
}
