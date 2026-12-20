import { useEffect } from 'react'
import { FileUpload } from '@/components/ui'

import { usePiaDocuments } from '../../hooks/usePiaDocuments'
import type { UploadedDocument } from '../../schema/uploadedDocumentSchema'
import type { PIAStepProps } from './types'

type Props = Pick<PIAStepProps, 'piaId' | 'ensurePiaId'> & {
  onChange: (documents: UploadedDocument[]) => void
}

export const SharingAgreementDocuments = ({ piaId, ensurePiaId, onChange }: Props) => {
  const { documents, upload, remove } = usePiaDocuments({
    piaId,
    fieldKey: 'sharing-agreement',
    ensurePiaId,
  })

  useEffect(() => {
    onChange(documents as UploadedDocument[])
  }, [documents]) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <FileUpload
      label="Agreement document"
      hint="DSA, DPA, or NDA. PDF or Word, up to 10 MB each."
      documents={documents}
      onUpload={(file) => upload.mutateAsync(file)}
      onRemove={(doc) => remove.mutateAsync(doc)}
    />
  )
}

export default SharingAgreementDocuments