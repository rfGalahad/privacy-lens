import { cors, json } from "../_shared/cors.ts";
import { getUserFromToken } from "../_shared/auth.ts";
import { supabaseAdmin } from "../_shared/supabaseAdmin.ts";
import { getCommentWithPia } from "../_shared/comments.ts";
import { LOGO_URL, sendViaResend } from "../_shared/resend.ts";
import { commentEmail } from './commentEmail.ts';

const APP_URLS = [
  "https://pdg-pia.org", // first entry is the fallback
  "https://privacy-lens-sooty.vercel.app",
  "http://localhost:5173",
];

const getAppUrl = (origin: string | null) =>
  origin && APP_URLS.includes(origin) ? origin : APP_URLS[0];


Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: cors(req.headers.get("origin")) });
  }
  if (req.method !== "POST") return json(req, { error: "Method not allowed" }, 405);

  try {
    const token = req.headers.get("Authorization")?.replace(/^Bearer\s+/i, "");
    const user = token ? await getUserFromToken(token) : null;
    if (!user) return json(req, { error: "Unauthorized" }, 401);

    const { commentId } = await req.json();
    const comment = await getCommentWithPia(commentId);

    // Only the author can trigger the email for their own comment.
    if (!comment || comment.author_id !== user.id) {
      return json(req, { error: "Forbidden" }, 403);
    }

    const { pia } = comment;
    const toOwner = comment.author_role === "reviewer";
    const recipientId = toOwner ? pia.user_id : pia.reviewer_id;
    if (!recipientId) {
      console.log("[notify-comment] skipped: no reviewer assigned", { commentId });
      return json(req, { sent: false });
    }

    const { data } = await supabaseAdmin.auth.admin.getUserById(recipientId);
    const email = data.user?.email;
    if (!email) {
      console.log("[notify-comment] skipped: recipient has no email", { commentId });
      return json(req, { sent: false });
    }

    const projectName = pia.project_name ?? "your PIA";
    const path = toOwner ? "analyst/pias" : "reviewer/pia";
    const link = `${getAppUrl(req.headers.get("origin"))}/${path}/${pia.id}`;

    await sendViaResend(
      email,
      `New comment on ${projectName}`,
      commentEmail({
        projectName,
        link,
        logoUrl: LOGO_URL,
        sender: toOwner ? "Reviewer" : "Analyst",
        section: comment.section,
        postedAt: comment.created_at,
      }),
      undefined,
      `pia-comment-${commentId}`,
    );

    console.log("[notify-comment] sent", { commentId });
    return json(req, { sent: true });
  } catch (err) {
    console.error("[notify-comment] failed", { message: (err as Error).message });
    return json(req, { error: "Internal server error" }, 500);
  }
});