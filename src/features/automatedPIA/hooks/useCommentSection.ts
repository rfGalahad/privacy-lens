import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { useAppForm } from '@/lib/form';
import { useToast } from '@/components/ui/Toast';
import { useAuth } from '@/features/auth';
import { addComment, downloadAttachment, listComments, type CommentRole } from '@/lib/supabase/comments';

const MAX_BYTES = 10 * 1024 * 1024;
const MAX_FILES = 5;

export const useCommentSection = (
  piaId: string, 
  readOnly: boolean, 
  viewerRole: CommentRole
) => {

  const { user } = useAuth();
  const toast = useToast();
  const queryClient = useQueryClient();

  const [files, setFiles] = useState<File[]>([]);

  const key = ['pia-comments', piaId];
  const { 
    data: comments = [], 
    isLoading, 
    isError, 
    refetch 
  } = useQuery({
    queryKey: key,
    queryFn: () => listComments(piaId),
    refetchInterval: readOnly ? false : 30_000,
  });

  const post = useMutation({
    mutationFn: ({ body, section }: { body: string; section: string }) =>
      addComment({
        piaId,
        role: viewerRole,
        body: body.trim(),
        section: section || null,
        files,
      }),
    onSuccess: () => {
      form.reset();
      setFiles([]);
      return queryClient.invalidateQueries({ queryKey: key });
    },
    onError: (err) => {
      console.error(err);
      toast.error('Couldn’t post your comment. Please try again.');
    },
  });

  const form = useAppForm({
    defaultValues: { body: '', section: '' },
    onSubmit: ({ value }) => {
      if (value.body.trim() && !post.isPending) post.mutate(value);
    },
  });

  const addFiles = (list: FileList | null) => {
    const next = [...files, ...Array.from(list ?? [])];
    if (next.length > MAX_FILES || next.some((f) => f.size > MAX_BYTES)) {
      toast.error('Attach up to 5 files, 10 MB each.');
      return;
    }
    setFiles(next);
  };

  const removeFile = (index: number) => setFiles(files.filter((_, i) => i !== index));

  const download = (attachment: Parameters<typeof downloadAttachment>[0]) =>
    downloadAttachment(attachment).catch(() => toast.error('Couldn’t download the file.'));

  return {
    userId: user?.id,
    comments,
    isLoading,
    isError,
    refetch,
    form,
    files,
    addFiles,
    removeFile,
    download,
    isPosting: post.isPending,
  };
};