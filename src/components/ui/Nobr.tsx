/** Слова с дефисом не рвутся по нему: «дизайн-система» и «AI-боты» переносятся целиком */
const WORD = /([\p{sc=Latin}\p{sc=Cyrillic}\d.]+(?:-[\p{sc=Latin}\p{sc=Cyrillic}\d]+)+)/u

export function nobr(text: string) {
  return text.split(WORD).map((part, i) =>
    i % 2 && part.length <= 14 ? (
      // цвет берём у строки: правило металла для «h1 *» иначе красит кусок в тёмный на чёрной шапке
      <span key={i} style={{ whiteSpace: 'nowrap', color: 'inherit' }}>
        {part}
      </span>
    ) : (
      part
    ),
  )
}
