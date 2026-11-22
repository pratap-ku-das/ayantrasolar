"use client";

import { useActionState } from "react";
import { replyToEnquiry } from "./actions";

export function ReplyForm({ id, email, provider }: { id: string; email: string | null; provider: string | null }) {
  const [state, action, pending] = useActionState(replyToEnquiry.bind(null, id), { message: "", error: false });
  return <form className="fields" action={action}>
    <label>Reply to customer<textarea name="reply" rows={3} required minLength={2} maxLength={2000} defaultValue={state.value || ""} /></label>
    <p className="fine">The customer can read this reply in request tracking. {email && provider ? `A notification will be sent to ${email}.` : email ? "Email sending is currently unconfigured." : "This request has no email address."}</p>
    <div><button className="btn btn-primary" disabled={pending}>{pending ? "Posting reply…" : "Post reply"}</button></div>
    {state.message && <p role={state.error ? "alert" : "status"} className={state.error ? "error" : ""}>{state.message}</p>}
  </form>;
}
