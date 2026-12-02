// Helpers for working with saved web links.

/**
 * Cleans up a typed or pasted link. Accepts "youtube.com/…" as well as
 * "https://youtube.com/…". Returns null if it isn't a usable web address.
 */
export function normaliseUrl(input: string): string | null {
  const trimmed = input.trim()
  if (!trimmed) return null
  const withScheme = /^[a-z][a-z\d+.-]*:/i.test(trimmed)
    ? trimmed
    : `https://${trimmed}`
  try {
    const url = new URL(withScheme)
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return null
    if (!url.hostname.includes('.') && url.hostname !== 'localhost') return null
    return url.href
  } catch {
    return null
  }
}

/**
 * Returns the link only if it is a plain web address (http or https), so a
 * damaged or hand-edited library can't turn a link into something unsafe.
 */
export function safeHref(url: string): string | null {
  try {
    const parsed = new URL(url)
    return parsed.protocol === 'http:' || parsed.protocol === 'https:'
      ? parsed.href
      : null
  } catch {
    return null
  }
}

/** "https://www.example.com/talks/1" → "example.com" */
export function displayDomain(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '')
  } catch {
    return url
  }
}
