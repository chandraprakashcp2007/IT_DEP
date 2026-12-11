export const NAME_MIN = 2
export const NAME_MAX = 40

export type NameResult = { ok: true; name: string } | { ok: false; error: string }

// Latin letters incl. Latin-1 accents (é, ñ, ö…), which print exactly with the PDF's standard fonts.
const LETTER = 'A-Za-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u00FF'
const ALLOWED = new RegExp(`^[${LETTER} .'-]+$`)
const NOT_LETTER = new RegExp(`[^${LETTER}]`, 'g')

/**
 * Normalizes and validates a student name.
 * - Collapses whitespace, trims, strips control characters and markup.
 * - Allows letters, spaces, dot, apostrophe and hyphen,
 *   e.g. "S. Chandra Prakash", "Anu-Priya", "D'Souza".
 */
export function validateName(raw: string): NameResult {
  const cleaned = raw
    .normalize('NFC')
    .replace(/[\u0000-\u001f\u007f<>{}[\]\\/`|]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
  if (cleaned.length === 0) return { ok: false, error: 'Please enter your name to continue.' }
  if (!ALLOWED.test(cleaned))
    return { ok: false, error: 'Please use English letters only, so your name prints perfectly on your certificate.' }
  const letters = cleaned.replace(NOT_LETTER, '')
  if (letters.length < NAME_MIN) return { ok: false, error: 'Your name needs at least 2 letters.' }
  if (cleaned.length > NAME_MAX) return { ok: false, error: `Please keep it within ${NAME_MAX} characters (initials are perfect).` }
  if (/^[.'-]/.test(cleaned) || /([.'-])\1/.test(cleaned)) return { ok: false, error: 'That name has some unusual punctuation. Please check it.' }
  return { ok: true, name: cleaned }
}

/** Key used to find a returning student's saved profile on this device. */
export function profileKey(name: string): string {
  return name.toLocaleLowerCase('en').replace(NOT_LETTER, '')
}

export function firstName(name: string): string {
  const parts = name.split(' ').filter((p) => p.replace(/[.'-]/g, '').length > 1)
  return parts[0] ?? name
}
