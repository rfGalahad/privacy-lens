const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY")!;
const RESEND_API_URL = "https://api.resend.com/emails";
const EMAIL_FROM = "Philippine Data Guardians <members@philippinedataguardians.org>";

export const LOGO_URL =
  "https://res.cloudinary.com/diuruuyas/image/upload/v1779172364/logo-pdg-1_gojiba.png";

export interface Attachment {
  filename: string;
  content: string; // base64
}

export async function sendViaResend(
  to: string,
  subject: string,
  html: string,
  attachments?: Attachment[],
  idempotencyKey?: string,
) {
  const res = await fetch(RESEND_API_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${RESEND_API_KEY}`,
      "Content-Type": "application/json",
      ...(idempotencyKey ? { "Idempotency-Key": idempotencyKey } : {}),
    },
    body: JSON.stringify({
      from: EMAIL_FROM,
      to,
      subject,
      html,
      ...(attachments?.length ? { attachments } : {}),
    }),
  });

  if (!res.ok) {
    throw new Error(`Resend error (${res.status}): ${await res.text()}`);
  }
}