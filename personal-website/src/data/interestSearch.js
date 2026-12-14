function normalize(value) {
  return value.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
    .replace(/['’]/g, '')
    .replace(/[^\p{L}\p{N}]+/gu, ' ').trim()
}

export function searchInterestEntries(entries, query) {
  const normalizedQuery = normalize(query)
  if (!normalizedQuery) return null

  const terms = normalizedQuery.split(' ')
  return entries.filter(({ title, author, year, platform, aliases = [] }) => {
    const text = normalize([title, author, year, platform, ...aliases].filter(Boolean).join(' '))
    return terms.every((term) => text.includes(term))
  })
}
