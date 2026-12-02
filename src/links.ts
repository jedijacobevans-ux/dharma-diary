// Helpers for working with saved web links: cleaning them up, and working out
// which in-app player (if any) can play them (SPEC.md section 2.5).

import type { LinkItem } from './types'

/** Everything needed to show a link's player. */
export type EmbedInfo =
  | { kind: 'youtube'; embedUrl: string; thumbnailUrl?: string }
  | { kind: 'soundcloud'; embedUrl: string; tall: boolean }
  | { kind: 'audio'; audioUrl: string }
  | { kind: 'none' }

const YOUTUBE_HOSTS = new Set([
  'youtube.com',
  'm.youtube.com',
  'music.youtube.com',
  'youtube-nocookie.com',
  'youtu.be',
])
const SOUNDCLOUD_HOSTS = new Set(['soundcloud.com', 'm.soundcloud.com'])
const AUDIO_EXTENSIONS = /\.(mp3|m4a|ogg|oga|opus|wav|aac|flac)$/i
const YOUTUBE_ID = /^[A-Za-z0-9_-]{11}$/

/** "90", "90s", "1m30s" or "1h2m3s" → seconds. */
function parseStartTime(value: string | null): number {
  if (!value) return 0
  if (/^\d+$/.test(value)) return Number(value)
  const match = /^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s)?$/.exec(value)
  if (!match) return 0
  const [, h = '0', m = '0', s = '0'] = match
  return Number(h) * 3600 + Number(m) * 60 + Number(s)
}

function youtubeEmbed(url: URL): EmbedInfo | null {
  const host = url.hostname.replace(/^www\./, '')
  if (!YOUTUBE_HOSTS.has(host)) return null

  const parts = url.pathname.split('/').filter(Boolean)
  let videoId: string | null = null
  if (host === 'youtu.be') videoId = parts[0] ?? null
  else if (parts[0] === 'watch') videoId = url.searchParams.get('v')
  else if (['embed', 'shorts', 'live', 'v'].includes(parts[0] ?? ''))
    videoId = parts[1] ?? null

  const base = 'https://www.youtube-nocookie.com/embed/'

  if (videoId && YOUTUBE_ID.test(videoId)) {
    const start = parseStartTime(
      url.searchParams.get('t') ?? url.searchParams.get('start'),
    )
    return {
      kind: 'youtube',
      embedUrl: `${base}${videoId}?rel=0${start ? `&start=${start}` : ''}`,
      thumbnailUrl: `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
    }
  }

  // A playlist link with no particular video.
  const list = url.searchParams.get('list')
  if (list && /^[A-Za-z0-9_-]+$/.test(list)) {
    return { kind: 'youtube', embedUrl: `${base}videoseries?list=${list}` }
  }
  return null
}

function soundcloudEmbed(url: URL): EmbedInfo | null {
  const host = url.hostname.replace(/^www\./, '')
  if (!SOUNDCLOUD_HOSTS.has(host)) return null
  // Needs at least an artist and a track or playlist: /artist/track
  const parts = url.pathname.split('/').filter(Boolean)
  if (parts.length < 2) return null

  const trackUrl = `https://soundcloud.com${url.pathname}`
  const params = new URLSearchParams({
    url: trackUrl,
    color: '#c8a774', // the app's accent colour
    auto_play: 'false',
    hide_related: 'true',
    show_comments: 'false',
    show_reposts: 'false',
    visual: 'false',
  })
  return {
    kind: 'soundcloud',
    embedUrl: `https://w.soundcloud.com/player/?${params}`,
    tall: parts[1] === 'sets', // playlists need room for the track list
  }
}

/** Works out which player, if any, can play this link inside the app. */
export function detectEmbed(link: string): EmbedInfo {
  const href = safeHref(link)
  if (!href) return { kind: 'none' }
  const url = new URL(href)

  const youtube = youtubeEmbed(url)
  if (youtube) return youtube
  const soundcloud = soundcloudEmbed(url)
  if (soundcloud) return soundcloud
  if (AUDIO_EXTENSIONS.test(url.pathname)) {
    return { kind: 'audio', audioUrl: href }
  }
  return { kind: 'none' }
}

/**
 * The stored embed fields for a link item, kept up to date with its URL.
 * Returns the same item if nothing changed.
 */
export function withEmbedFields(item: LinkItem): LinkItem {
  const info = detectEmbed(item.url)
  const thumbnailUrl = info.kind === 'youtube' ? info.thumbnailUrl : undefined
  if (item.embed === info.kind && item.thumbnailUrl === thumbnailUrl) return item
  const updated: LinkItem = { ...item, embed: info.kind }
  if (thumbnailUrl) updated.thumbnailUrl = thumbnailUrl
  else delete updated.thumbnailUrl
  return updated
}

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
