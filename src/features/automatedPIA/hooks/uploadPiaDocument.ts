import type { UploadedDocument } from '../schema/uploadedDocumentSchema'

export const uploadPiaDocument = async (file: File): Promise<UploadedDocument> => {
  const body = new FormData()
  body.append('file', file)

  const res = await fetch('/api/pia/documents', { method: 'POST', body }) // TODO: your endpoint
  if (!res.ok) throw new Error('Upload failed')

  const { id, url } = await res.json()
  return { id, url, name: file.name, size: file.size }
}