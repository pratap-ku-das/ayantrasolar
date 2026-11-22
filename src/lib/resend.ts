type Email = { to: string; subject: string; text: string; replyTo?: string };

export async function sendWithResend(email: Email, key: string, config: { apiKey: string; from: string }) {
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${config.apiKey}`,
      "Content-Type": "application/json",
      "Idempotency-Key": key,
    },
    body: JSON.stringify({
      from: config.from,
      to: [email.to],
      subject: email.subject,
      text: email.text,
      reply_to: email.replyTo,
    }),
    cache: "no-store",
    signal: AbortSignal.timeout(6000),
  });
  if (!response.ok) throw new Error(`Resend rejected the message (HTTP ${response.status})`);
  const result: { id?: string } = await response.json();
  if (!result.id) throw new Error("Resend did not return an email ID");
}
