import type { Mailer, MailMessage } from "./types.ts";

const RESEND_ENDPOINT = "https://api.resend.com/emails";

export function createResendMailer(apiKey: string | undefined, from: string): Mailer | null {
  if (!apiKey || !apiKey.trim()) return null;
  const key = apiKey.trim();
  return {
    async send(message: MailMessage): Promise<void> {
      const res = await fetch(RESEND_ENDPOINT, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${key}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from,
          to: [message.to],
          subject: message.subject,
          text: message.text,
          html: message.html,
        }),
      });
      if (!res.ok) {
        const detail = await res.text().catch(() => "");
        throw new Error(`Resend HTTP ${res.status}: ${detail.slice(0, 200)}`);
      }
    },
  };
}

export function escapeHtml(input: string): string {
  return input
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

export function buildCommentConfirmMail(opts: {
  to: string;
  authorName: string;
  slug: string;
  verifyUrl: string;
}): MailMessage {
  const safeName = escapeHtml(opts.authorName);
  const safeUrl = escapeHtml(opts.verifyUrl);
  return {
    to: opts.to,
    subject: "Bekräfta din kommentar på Positronic",
    text: [
      `Hej ${opts.authorName},`,
      "",
      "Klicka på länken nedan för att publicera din kommentar på Positronic:",
      opts.verifyUrl,
      "",
      "Efter bekräftelsen hålls du inloggad i 30 dagar i den här webbläsaren så att framtida kommentarer publiceras direkt.",
      "Om du inte skrev kommentaren kan du ignorera det här mejlet.",
    ].join("\n"),
    html: `<div style="font-family:system-ui,sans-serif;max-width:520px;color:#0A0F13;line-height:1.55">
<div style="border-top:4px solid #F2801F;padding-top:16px">
<p style="font-size:13px;letter-spacing:.08em;text-transform:uppercase;color:#4B555D;margin:0 0 12px">Positronic</p>
<p>Hej ${safeName},</p>
<p>Klicka här för att verifiera din e-post och publicera din kommentar:</p>
<p style="margin:20px 0"><a href="${safeUrl}" style="display:inline-block;background:#1B5FC6;color:#fff;text-decoration:none;padding:10px 18px;font-weight:600">Publicera kommentaren</a></p>
<p style="font-size:13px;color:#4B555D">När du bekräftat hålls du inloggad i 30 dagar så att nästa kommentar går igenom direkt. Länken gäller i 24 timmar.</p>
</div></div>`,
  };
}

export function buildSubscribeConfirmMail(opts: {
  to: string;
  name?: string;
  verifyUrl: string;
  unsubscribeUrl: string;
}): MailMessage {
  const greeting = opts.name ? `Hej ${opts.name},` : "Hej,";
  const safeGreeting = escapeHtml(greeting);
  const safeUrl = escapeHtml(opts.verifyUrl);
  const safeUnsub = escapeHtml(opts.unsubscribeUrl);
  return {
    to: opts.to,
    subject: "Bekräfta din prenumeration på Positronics morgonbrev",
    text: [
      greeting,
      "",
      "Bekräfta att du vill få Positronics morgonbrev om AI i praktiken, marknaden, vetenskapen och makten bakom tekniken:",
      opts.verifyUrl,
      "",
      `Du kan alltid avregistrera dig med ett klick: ${opts.unsubscribeUrl}`,
    ].join("\n"),
    html: `<div style="font-family:system-ui,sans-serif;max-width:520px;color:#0A0F13;line-height:1.55">
<div style="border-top:4px solid #F2801F;padding-top:16px">
<p style="font-size:13px;letter-spacing:.08em;text-transform:uppercase;color:#4B555D;margin:0 0 12px">Positronic · Morgonbrevet</p>
<p>${safeGreeting}</p>
<p>Klicka här för att bekräfta din prenumeration på morgonbrevet:</p>
<p style="margin:20px 0"><a href="${safeUrl}" style="display:inline-block;background:#1B5FC6;color:#fff;text-decoration:none;padding:10px 18px;font-weight:600">Bekräfta prenumeration</a></p>
<p style="font-size:13px;color:#4B555D">Länken gäller i 24 timmar. Vill du inte prenumerera? Ignorera mejlet eller <a href="${safeUnsub}" style="color:#1B5FC6">avregistrera dig här</a>.</p>
</div></div>`,
  };
}
