const escapeHtml = (v: string) =>
  v.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&#39;");

interface CommentEmailInput {
  projectName: string;
  link: string;
  logoUrl: string;
  sender: string;
  section: string | null;
  postedAt: string;
}

const row = (label: string, value: string) => `
  <tr>
    <td style="padding:3px 0;color:#64748b;width:30%;vertical-align:top;">${label}</td>
    <td style="padding:3px 0;color:#0a2744;font-weight:700;">${escapeHtml(value)}</td>
  </tr>`;

export function commentEmail(i: CommentEmailInput): string {
  const posted = new Date(i.postedAt).toLocaleString("en-PH", {
    dateStyle: "long", timeStyle: "short", timeZone: "Asia/Manila",
  });

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>New comment on your Privacy Impact Assessment</title>
</head>
<body style="margin:0;padding:0;background:#f0f2f5;font-family:Inter,Helvetica,Arial,sans-serif;">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;">${escapeHtml(i.sender)} commented on ${escapeHtml(i.projectName)}.</div>
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f0f2f5;padding:16px 0;">
    <tr><td align="center" style="padding:0 8px;">
      <table cellpadding="0" cellspacing="0" style="width:100%;max-width:600px;background:#ffffff;">
        <tr><td style="background:#0a3d6b;padding:16px 24px;">
          <table cellpadding="0" cellspacing="0"><tr>
            <td style="padding-right:12px;"><img src="${i.logoUrl}" alt="" width="26" height="32" style="display:block;border:0;" /></td>
            <td style="font-size:18px;font-weight:700;color:#ffffff;">Philippine Data Guardians</td>
          </tr></table>
        </td></tr>
        <tr><td style="height:3px;line-height:3px;font-size:0;background:#f59e0b;">&nbsp;</td></tr>

        <tr><td style="padding:40px 32px 24px;">
          <h1 style="font-size:24px;color:#0a2744;margin:0 0 8px;line-height:1.3;">You have a new comment</h1>
          <p style="font-size:15px;color:#64748b;margin:0;line-height:1.6;">Sign in to read it, reply or upload supporting documents.</p>
        </td></tr>

        <tr><td style="padding:0 32px 28px;">
          <table width="100%" cellpadding="0" cellspacing="0" style="background:#f8fafd;border:1px solid #e8edf3;border-radius:6px;">
            <tr><td style="padding:16px 20px;">
              <table width="100%" cellpadding="0" cellspacing="0" style="font-size:14px;line-height:1.6;">
                ${row("Project", i.projectName)}
                ${row("From", i.sender)}
                ${row("About", i.section ?? "General")}
                ${row("Posted", posted)}
              </table>
            </td></tr>
          </table>
        </td></tr>

        <tr><td style="padding:0 32px 36px;">
          <table cellpadding="0" cellspacing="0"><tr>
            <td style="background:#0a3d6b;border-radius:6px;">
              <a href="${escapeHtml(i.link)}" style="display:inline-block;padding:12px 20px;font-size:14px;font-weight:700;color:#ffffff;text-decoration:none;">View comment</a>
            </td>
          </tr></table>
        </td></tr>

        <tr><td style="background:#f8fafd;border-top:1px solid #e8edf3;padding:20px 32px;text-align:center;font-size:12px;color:#94a3b8;line-height:1.8;">
          Please reply in the app, not to this email.<br />
          &copy; ${new Date().getFullYear()} Philippine Data Guardians &middot; Securing your digital future.
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;
}