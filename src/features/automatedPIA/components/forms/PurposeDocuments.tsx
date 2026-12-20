import { FileUpload } from '@/components/ui'

import { usePiaDocuments } from '../../hooks/usePiaDocuments'
import type { PIAStepProps } from './types'

type PurposeDocumentsProps = Pick<PIAStepProps, 'piaId' | 'ensurePiaId'>

export const PurposeDocuments = ({ piaId, ensurePiaId }: PurposeDocumentsProps) => {
  const { documents, upload, remove } = usePiaDocuments({
    piaId,
    fieldKey: 'purpose',
    ensurePiaId,
  })

  return (
    <FileUpload
      label="Supporting Documents (optional)"
      hint="Policies, guidelines, manuals, board resolutions. PDF or Word, up to 10 MB each."
      documents={documents}
      onUpload={(file) => upload.mutateAsync(file)}
      onRemove={(doc) => remove.mutateAsync(doc)}
    />
  )
}

export default PurposeDocuments;