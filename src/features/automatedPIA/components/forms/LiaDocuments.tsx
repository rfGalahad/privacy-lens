import { useEffect } from 'react'
import { FileUpload } from '@/components/ui'

import { usePiaDocuments } from '../../hooks/usePiaDocuments'
import type { UploadedDocument } from '../../schema/uploadedDocumentSchema'
import type { PIAStepProps } from './types'

type LiaDocumentsProps = Pick<PIAStepProps, 'piaId' | 'ensurePiaId'> & {
  onChange: (documents: UploadedDocument[]) => void
}

export const LiaDocuments = ({ piaId, ensurePiaId, onChange }: LiaDocumentsProps) => {
  const { documents, upload, remove } = usePiaDocuments({
    piaId,
    fieldKey: 'lia',
    ensurePiaId,
  })

  // Mirror the uploaded files into form state so the
  // "summary or attachment" rule can see them
  useEffect(() => {
    onChange(documents as UploadedDocument[])
  }, [documents]) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <FileUpload
      label="LIA Document (optional if a summary is provided)"
      hint="Completed Legitimate Interest Assessment. PDF or Word, up to 10 MB each."
      documents={documents}
      onUpload={(file) => upload.mutateAsync(file)}
      onRemove={(doc) => remove.mutateAsync(doc)}
    />
  )
}

export default LiaDocuments