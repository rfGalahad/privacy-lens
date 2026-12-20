import { useRef, useState } from 'react'
import { Paperclip, X } from 'lucide-react'
import { getPiaDocumentUrl, type PiaDocument } from '@/lib/supabase/piaDocuments'

type FileUploadProps = {
  label: string
  hint?: string
  documents: PiaDocument[]
  onUpload: (file: File) => Promise<unknown>
  onRemove: (doc: PiaDocument) => Promise<unknown>
  accept?: string
  maxSizeMB?: number
}

const formatSize = (bytes: number) =>
  bytes < 1024 * 1024
    ? `${Math.max(1, Math.round(bytes / 1024))} KB`
    : `${(bytes / (1024 * 1024)).toFixed(1)} MB`

export const FileUpload = ({
  label, hint, documents, onUpload, onRemove,
  accept = '.pdf,.doc,.docx', maxSizeMB = 10,
}: FileUploadProps) => {
  const inputRef = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleFiles = async (files: FileList | null) => {
    if (!files?.length) return
    setError(null)
    setBusy(true)
    for (const file of Array.from(files)) {
      if (file.size > maxSizeMB * 1024 * 1024) {
        setError(`"${file.name}" exceeds ${maxSizeMB} MB`)
        continue
      }
      try {
        await onUpload(file)
      } catch {
        setError(`Failed to upload "${file.name}". Please try again.`)
      }
    }
    setBusy(false)
    if (inputRef.current) inputRef.current.value = ''
  }

  const open = async (doc: PiaDocument) => {
    try {
      window.open(await getPiaDocumentUrl(doc.path), '_blank', 'noopener,noreferrer')
    } catch {
      setError('Could not open the file. Please try again.')
    }
  }

  const remove = async (doc: PiaDocument) => {
    try {
      await onRemove(doc)
    } catch {
      setError(`Could not remove "${doc.name}".`)
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <span className="text-sm font-medium text-text-primary">{label}</span>
      {hint && <span className="text-xs text-text-secondary">{hint}</span>}

      <div>
        <input
          ref={inputRef}
          type="file"
          multiple
          accept={accept}
          className="hidden"
          onChange={(e) => handleFiles(e.target.files)}
        />
        <button
          type="button"
          disabled={busy}
          onClick={() => inputRef.current?.click()}
          className="inline-flex items-center gap-2 rounded-md border border-border px-3 py-2 text-sm disabled:opacity-60"
        >
          <Paperclip className="h-4 w-4" />
          {busy ? 'Uploading…' : 'Attach files'}
        </button>
      </div>

      {documents.length > 0 && (
        <ul className="flex flex-col gap-1">
          {documents.map((doc) => (
            <li
              key={doc.id}
              className="flex items-center justify-between rounded-md border border-border px-3 py-2 text-sm"
            >
              <span className="flex min-w-0 gap-2">
                <button type="button" className="truncate text-left underline" onClick={() => open(doc)}>
                  {doc.name}
                </button>
                <span className="text-text-secondary">({formatSize(doc.size)})</span>
              </span>
              <button type="button" aria-label={`Remove ${doc.name}`} onClick={() => remove(doc)}>
                <X className="h-4 w-4" />
              </button>
            </li>
          ))}
        </ul>
      )}

      {error && <span className="text-sm text-danger">{error}</span>}
    </div>
  )
}