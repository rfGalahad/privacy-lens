import { supabaseAdmin } from "./supabaseAdmin.ts";

export interface CommentWithPia {
  author_id: string;
  author_role: "owner" | "reviewer";
  section: string | null;
  created_at: string;
  pia: {
    id: string;
    user_id: string;
    reviewer_id: string | null;
    reviewer_name: string | null;
    project_name: string | null;
  };
}
export async function getCommentWithPia(commentId: string): Promise<CommentWithPia | null> {
  const { data, error } = await supabaseAdmin
    .from("pia_comments")
    .select(`
      author_id, 
      author_role,
      section, 
      created_at, 
      pia:pia_id (id, user_id, reviewer_id, reviewer_name, project_name)
    `)
    .eq("id", commentId)
    .maybeSingle();

  if (error) throw error;
  return data as unknown as CommentWithPia | null;
}