import { useRef } from 'react'

interface FooterProps {
  onExport: () => void
  /** Called with the chosen backup file. */
  onImport: (file: File) => void
  /** A short message after an export or import, if any. */
  status: string | null
}

/** The backup reminder and the Export / Import buttons. */
export default function Footer({ onExport, onImport, status }: FooterProps) {
  const fileInput = useRef<HTMLInputElement>(null)

  return (
    <footer className="mt-20 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-line pt-6 text-sm">
      <p className="flex-1 basis-72 leading-relaxed text-ink-faint">
        Your library is stored only in this browser. Export a backup now and
        then, so it isn’t lost if the browser’s data is cleared.
      </p>
      <div className="flex items-center gap-2">
        <button type="button" onClick={onExport} className={footerButton}>
          Export backup
        </button>
        <button
          type="button"
          onClick={() => fileInput.current?.click()}
          className={footerButton}
        >
          Import backup
        </button>
        <input
          ref={fileInput}
          type="file"
          accept=".json,application/json"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0]
            // Reset, so choosing the same file again still triggers a change.
            e.target.value = ''
            if (file) onImport(file)
          }}
        />
      </div>
      {status && (
        <p role="status" className="w-full text-accent">
          {status}
        </p>
      )}
    </footer>
  )
}

const footerButton =
  'rounded-full border border-line px-4 py-1.5 text-ink-muted transition-colors duration-200 hover:border-accent/50 hover:text-ink focus-visible:outline-2 focus-visible:outline-accent'
