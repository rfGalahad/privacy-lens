import { supabase } from '@/lib/supabase/client';

//-----------------------------------------------------------
// TYPES
//-----------------------------------------------------------

export type CommentRole = 'owner' | 'reviewer';

export interface Attachment { name: string; path: string }

export interface PIAComment {
  id: string;
  author_id: string;
  author_name: string | null;
  author_role: CommentRole;
  section: string | null;
  body: string;
  attachments: Attachment[];
  created_at: string;
}

//-----------------------------------------------------------
// CONSTANTS
//-----------------------------------------------------------

const BUCKET = 'pia-comment-files';

//-----------------------------------------------------------
// QUERIES
//-----------------------------------------------------------

export async function listComments(piaId: string): Promise<PIAComment[]> {
  const { data, error } = await supabase
    .from('pia_comments')
    .select('id, author_id, author_role, author_name, section, body, attachments, created_at')
    .eq('pia_id', piaId)
    .order('created_at');
  if (error) throw error;
  return data as PIAComment[];
}

export async function addComment(args: {
  piaId: string; 
  role: CommentRole; 
  body: string; 
  section: string | null; 
  files: File[];
}) {
  const attachments: Attachment[] = [];
  for (const file of args.files) {
    const safe = file.name.replace(/[^\w.-]+/g, '_');
    const path = `${args.piaId}/${crypto.randomUUID()}-${safe}`;
    const { error } = await supabase.storage.from(BUCKET).upload(path, file);
    if (error) throw error;
    attachments.push({ name: file.name, path });
  }
  const { data, error } = await supabase
    .from('pia_comments')
    .insert({ pia_id: args.piaId, author_role: args.role, body: args.body, section: args.section, attachments })
    .select('id')
    .single();
  if (error) throw error;

  // The comment is already saved, so an email failure shouldn't fail the post.
  const { error: mailError } = await supabase.functions.invoke('notify-comment', {
    body: { commentId: data.id },
  });
  
  if (mailError) console.error('notify-comment:', mailError);
}

export async function downloadAttachment({ path, name }: Attachment) {
  const { data, error } = await supabase.storage
    .from(BUCKET)
    .createSignedUrl(path, 60, { download: name });
  if (error) throw error;
  window.location.assign(data.signedUrl);
}