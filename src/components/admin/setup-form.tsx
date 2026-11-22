"use client";

import { useActionState, useState } from "react";
import { setupFirstAdministrator } from "./actions";

export function SetupForm() {
  const [state, action, pending] = useActionState(setupFirstAdministrator, { error: "" });
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  return <form action={action} className="fields">
    <label>Full name<input name="name" value={name} onChange={event=>setName(event.target.value)} autoComplete="name" required minLength={2} maxLength={100}/></label>
    <label>Staff email<input name="email" type="email" value={email} onChange={event=>setEmail(event.target.value)} autoComplete="email" required maxLength={250}/></label>
    <label>One-time setup code<input name="code" type="password" autoComplete="off" spellCheck={false} required minLength={32} maxLength={32}/></label>
    <label>Choose a password<input name="password" type="password" autoComplete="new-password" required minLength={14} maxLength={200} aria-describedby="setup-password-help"/></label>
    <p id="setup-password-help" className="fine">Use at least 14 characters.</p>
    <label>Confirm password<input name="confirm" type="password" autoComplete="new-password" required minLength={14} maxLength={200}/></label>
    {state.error&&<p role="alert" className="error">{state.error}</p>}
    <button className="btn btn-primary" disabled={pending}>{pending?"Creating account…":"Create administrator"}</button>
  </form>;
}
