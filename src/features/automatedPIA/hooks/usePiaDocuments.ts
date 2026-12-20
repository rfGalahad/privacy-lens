import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  addPiaDocument,
  deletePiaDocument,
  listPiaDocuments,
  type PiaDocument,
} from '@/lib/supabase/piaDocuments'

export const usePiaDocuments = (args: {
  piaId: string | undefined
  fieldKey: string
  ensurePiaId: () => Promise<string> // creates the draft if needed
}) => {
  const { piaId, fieldKey, ensurePiaId } = args
  const queryClient = useQueryClient()
  const queryKey = ['pia-documents', piaId, fieldKey]

  const documents = useQuery({
    queryKey,
    queryFn: () => listPiaDocuments(piaId!, fieldKey),
    enabled: !!piaId,
  })

  const upload = useMutation({
    mutationFn: async (file: File) =>
      addPiaDocument({ piaId: await ensurePiaId(), fieldKey, file }),
    onSuccess: (doc) =>
      queryClient.setQueryData<PiaDocument[]>(['pia-documents', doc.piaId, fieldKey], (old) => [
        ...(old ?? []),
        doc,
      ]),
  })

  const remove = useMutation({
    mutationFn: deletePiaDocument,
    onSuccess: (_, doc) =>
      queryClient.setQueryData<PiaDocument[]>(queryKey, (old) =>
        (old ?? []).filter((d) => d.id !== doc.id),
      ),
  })

  return { documents: documents.data ?? [], upload, remove }
}