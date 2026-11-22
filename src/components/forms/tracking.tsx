"use client";
import { useRef, useState, type FormEvent } from "react";
import { replyBody, trackSchema } from "@/lib/validation";

type Identity = typeof trackSchema._output;
type Conversation = {
  reference: string;
  status: string;
  updatedAt: string;
  originalMessage: string;
  messages: { id: string; author: "CUSTOMER" | "STAFF"; body: string; createdAt: string }[];
};

const date = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" });

export function Tracking({ reference = "" }: { reference?: string }) {
  const [error, setError] = useState("");
  const [messageError, setMessageError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [draft, setDraft] = useState("");
  const [identity, setIdentity] = useState<Identity | null>(null);
  const [conversation, setConversation] = useState<Conversation | null>(null);
  const pendingMessage = useRef<{ body: string; id: string } | null>(null);

  async function load(details: Identity, message?: { body: string; id: string }, refreshing = false) {
    setBusy(true);
    setNotice("");
    const reportError = message === undefined && !refreshing ? setError : setMessageError;
    reportError("");
    try {
      const response = await fetch("/api/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...details, message: message?.body, messageId: message?.id }),
        cache: "no-store",
      });
      const body = await response.json();
      if (!response.ok) {
        reportError(body.error);
        return;
      }
      setConversation(body);
      setIdentity(details);
      if (message !== undefined) {
        setDraft("");
        pendingMessage.current = null;
        setNotice("Your message was sent to AYANTRA.");
      }
    } catch {
      reportError("The connection was interrupted. Check your conversation before trying again.");
    } finally {
      setBusy(false);
    }
  }

  function check(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNotice("");
    setConversation(null);
    setIdentity(null);
    pendingMessage.current = null;
    setDraft("");
    setMessageError("");
    const details = trackSchema.safeParse(Object.fromEntries(new FormData(event.currentTarget)));
    if (!details.success) {
      setError(details.error.issues[0].message);
      return;
    }
    void load(details.data);
  }

  function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!identity || busy) return;
    const message = replyBody.safeParse(draft);
    if (!message.success) {
      setMessageError(message.error.issues[0].message);
      return;
    }
    if (pendingMessage.current?.body !== message.data) pendingMessage.current = { body: message.data, id: crypto.randomUUID() };
    void load(identity, pendingMessage.current);
  }

  return <>
    <form className="panel fields" onSubmit={check}>
      <label>Request reference<input required name="reference" defaultValue={reference} autoComplete="off" maxLength={30} /></label>
      <label>Mobile number<input required type="tel" autoComplete="tel" name="phone" maxLength={28} /></label>
      <button className="btn btn-primary" disabled={busy}>Check status</button>
      {error && <p role="alert" className="error">{error}</p>}
    </form>
    {conversation && identity && <section className="panel tracking-result fields">
      <div className="between">
        <div><h2>Request status</h2><p className="request-reference">{conversation.reference}</p></div>
        <span className="status">{conversation.status.toLowerCase().replaceAll("_", " ")}</span>
      </div>
      <p className="fine">Updated <time dateTime={conversation.updatedAt}>{date.format(new Date(conversation.updatedAt))}</time></p>
      <h3>Conversation</h3>
      <ol className="request-thread">
        <li data-author="CUSTOMER"><strong>Your original request</strong><p>{conversation.originalMessage}</p></li>
        {conversation.messages.map(entry => <li key={entry.id} data-author={entry.author}>
          <div className="between"><strong>{entry.author === "STAFF" ? "AYANTRA" : "You"}</strong><time className="fine" dateTime={entry.createdAt}>{date.format(new Date(entry.createdAt))}</time></div>
          <p>{entry.body}</p>
        </li>)}
      </ol>
      <form className="fields" onSubmit={send}>
        <label>Message AYANTRA<textarea rows={3} required minLength={2} maxLength={2000} value={draft} onChange={event => setDraft(event.target.value)} /></label>
        <p className="fine">Please leave out identity documents, bank details and passwords.</p>
        <div className="thread-actions">
          <button className="btn btn-primary" disabled={busy}>Send message</button>
          <button className="btn btn-outline" type="button" disabled={busy} onClick={() => void load(identity, undefined, true)}>Refresh conversation</button>
        </div>
        {messageError && <p role="alert" className="error">{messageError}</p>}
        <p role="status">{notice || (busy ? "Updating your request…" : "")}</p>
      </form>
    </section>}
  </>;
}
