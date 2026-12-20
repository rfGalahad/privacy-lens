import { z } from 'zod'

export const approvalSignOffSchema = z.object({
  preparedBy: z.object({
    name: z.string().min(1, 'Name is required'),
    date: z.string(), // stamped automatically on submit
  }),
  reviewedBy: z.object({ name: z.string().min(1, 'Name is required') }), // Data Protection Officer
  approvedBy: z.object({ name: z.string().min(1, 'Name is required') }),
})

export type ApprovalSignOffValues = z.infer<typeof approvalSignOffSchema>
export const approvalSignOffFieldNames = approvalSignOffSchema.keyof().options