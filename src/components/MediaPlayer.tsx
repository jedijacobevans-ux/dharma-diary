import type { EmbedInfo } from '../links'

interface MediaPlayerProps {
  embed: Exclude<EmbedInfo, { kind: 'none' }>
  title: string
}

/** The in-app player for YouTube, SoundCloud and direct audio links. */
export default function MediaPlayer({ embed, title }: MediaPlayerProps) {
  if (embed.kind === 'youtube') {
    return (
      <div className="aspect-video overflow-hidden rounded-2xl bg-canvas">
        <iframe
          src={embed.embedUrl}
          title={`${title} (YouTube player)`}
          className="size-full"
          allow="encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
          // YouTube's player needs to know which site it's on to play.
          referrerPolicy="strict-origin-when-cross-origin"
        />
      </div>
    )
  }

  if (embed.kind === 'soundcloud') {
    return (
      <div className="overflow-hidden rounded-2xl bg-canvas">
        <iframe
          src={embed.embedUrl}
          title={`${title} (SoundCloud player)`}
          className={`w-full ${embed.tall ? 'h-[400px]' : 'h-[166px]'}`}
          allow="encrypted-media"
        />
      </div>
    )
  }

  return (
    <div className="rounded-2xl border border-line bg-canvas p-4">
      {/* preload="metadata" fetches only the length, not the whole file. */}
      <audio
        controls
        preload="metadata"
        src={embed.audioUrl}
        className="w-full"
        aria-label={`${title} (audio)`}
      >
        Your browser can’t play this audio file.
      </audio>
    </div>
  )
}
