import { supabase } from '@/lib/supabase/client'

export const PIA_DOCUMENTS_BUCKET = 'pia-documents'

export interface PiaDocument {
  id: string
  piaId: string
  fieldKey: string
  name: string
  size: number
  path: string
  createdAt: string
}

interface PiaDocumentDbRow {
  id: string
  pia_id: string
  field_key: string
  file_name: string
  file_size: number
  storage_path: string
  created_at: string
}

const toDocument = (r: PiaDocumentDbRow): PiaDocument => ({
  id: r.id,
  piaId: r.pia_id,
  fieldKey: r.field_key,
  name: r.file_name,
  size: r.file_size,
  path: r.storage_path,
  createdAt: r.created_at,
})

const sanitizeFileName = (name: string) =>
  name
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '') // drop the accent marks NFKD splits off ("é" → "e", not "e_")
    .replace(/[^\w.-]+/g, '_')
    .slice(-100)

export async function listPiaDocuments(piaId: string, fieldKey: string): Promise<PiaDocument[]> {
  const { data, error } = await supabase
    .from('pia_documents')
    .select('id, pia_id, field_key, file_name, file_size, storage_path, created_at')
    .eq('pia_id', piaId)
    .eq('field_key', fieldKey)
    .order('created_at', { ascending: true })
  if (error) throw error
  return (data as PiaDocumentDbRow[]).map(toDocument)
}

/** Upload the file, then record it. If the insert fails, remove the file again. */
export async function addPiaDocument(args: {
  piaId: string
  fieldKey: string
  file: File
}): Promise<PiaDocument> {
  const { piaId, fieldKey, file } = args

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()
  if (authError || !user) throw new Error('Not signed in')

  const id = crypto.randomUUID()
  const path = `${user.id}/${piaId}/${id}-${sanitizeFileName(file.name)}`

  const { error: uploadError } = await supabase.storage
    .from(PIA_DOCUMENTS_BUCKET)
    .upload(path, file, { contentType: file.type || undefined, upsert: false })
  if (uploadError) throw uploadError

  const { data, error } = await supabase
    .from('pia_documents')
    .insert({
      id,
      pia_id: piaId,
      field_key: fieldKey,
      file_name: file.name,
      file_size: file.size,
      mime_type: file.type || null,
      storage_path: path,
    })
    .select('id, pia_id, field_key, file_name, file_size, storage_path, created_at')
    .single()

  if (error) {
    await supabase.storage.from(PIA_DOCUMENTS_BUCKET).remove([path])
    throw error
  }
  return toDocument(data as PiaDocumentDbRow)
}

/** Row first (RLS-guarded), then the file. A leftover file is harmless; a leftover row is not. */
export async function deletePiaDocument(doc: PiaDocument) {
  const { data, error } = await supabase
    .from('pia_documents')
    .delete()
    .eq('id', doc.id)
    .select('id') // detects a silent RLS block (e.g. PIA no longer a draft)
  if (error) throw error
  if (!data?.length) throw new Error('Document could not be removed.')

  const { error: storageError } = await supabase.storage
    .from(PIA_DOCUMENTS_BUCKET)
    .remove([doc.path])
  if (storageError) console.error('Failed to delete file from storage:', storageError)
}

export async function getPiaDocumentUrl(path: string, expiresInSeconds = 3600) {
  const { data, error } = await supabase.storage
    .from(PIA_DOCUMENTS_BUCKET)
    .createSignedUrl(path, expiresInSeconds)
  if (error) throw error
  return data.signedUrl
}