/** Слова с дефисом не рвутся по нему: «дизайн-система» и «AI-боты» переносятся целиком */
const WORD = /([\p{sc=Latin}\p{sc=Cyrillic}\d.]+(?:-[\p{sc=Latin}\p{sc=Cyrillic}\d]+)+)/u

export function nobr(text: string) {
  return text.split(WORD).map((part, i) =>
    i % 2 ? (
      <span key={i} style={{ whiteSpace: 'nowrap' }}>
        {part}
      </span>
    ) : (
      part
    ),
  )
}
