// Open Library work-cover IDs matched by edition ISBN. These are a fallback
// when Open Library has a cover for the book but not for the logged edition.
const coverByIsbn = new Map([
  ['9781786530509', 8751471],
  ['9780593441282', 14625690],
  ['9781509836161', 10176126],
  ['9780316097529', 7387629],
  ['9781579126254', 12996560],
  ['9781984878106', 10470266],
  ['9780439139595', 12059372],
  ['9781635575569', 15254465],
  ['9780062645227', 8189045],
  ['9780718188726', 8238803],
  ['9780812997194', 13485737],
  ['9780241988251', 11358314],
  ['9780062676788', 9155652],
  ['9780241608371', 14815421],
  ['9789123672608', 10834742],
  ['9780593139134', 10512439],
  ['9780385546898', 15200463],
  ['9780316556347', 8739376],
  ['9780316499446', 12801126],
  ['9780439136365', 10580435],
  ['9781250853677', 13750608],
  ['9781501154645', 10139078],
  ['9780241512425', 12929475],
  ['9781501135910', 8858487],
])

// Verified public editions for log entries without an ISBN.
const coverByBook = new Map([
  ["The Captain Class: The Hidden Force that Creates the World's Greatest Teams|Sam Walker", 13485737],
  ['The Song of Achilles|Madeline Miller', 7098465],
  ['Make Your Bed: Little Things That Can Change Your Life...and Maybe the World|William H. McRaven', 7984714],
])

export function bookCoverSources(book) {
  const coverId = coverByIsbn.get(book.isbn) ?? coverByBook.get(`${book.title}|${book.author}`)
  const workCover = coverId ? `https://covers.openlibrary.org/b/id/${coverId}-M.jpg?default=false` : null
  const isbnCover = /^(?:97[89]\d{10}|\d{9}[\dX])$/.test(book.isbn ?? '')
    ? `https://covers.openlibrary.org/b/isbn/${book.isbn}-M.jpg?default=false`
    : null
  return [isbnCover ?? workCover, isbnCover ? workCover : null]
}
