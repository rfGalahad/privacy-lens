import { useEffect } from 'react'
import { FileUpload } from '@/components/ui'

import { usePiaDocuments } from '../../hooks/usePiaDocuments'
import type { UploadedDocument } from '../../schema/uploadedDocumentSchema'
import type { PIAStepProps } from './types'

type Props = Pick<PIAStepProps, 'piaId' | 'ensurePiaId'> & {
  fieldKey: 'security-organizational' | 'security-physical' | 'security-technical'
  hint: string
  onChange: (documents: UploadedDocument[]) => void
}

export const SecurityDocuments = ({ piaId, ensurePiaId, fieldKey, hint, onChange }: Props) => {
  const { documents, upload, remove } = usePiaDocuments({ piaId, fieldKey, ensurePiaId })

  useEffect(() => {
    onChange(documents as UploadedDocument[])
  }, [documents]) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <FileUpload
      label="Supporting documents (optional)"
      hint={hint}
      documents={documents}
      onUpload={(file) => upload.mutateAsync(file)}
      onRemove={(doc) => remove.mutateAsync(doc)}
    />
  )
}

export default SecurityDocuments