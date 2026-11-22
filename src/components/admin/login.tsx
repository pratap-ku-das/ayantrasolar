"use client";
import { useActionState, useState } from "react";
import { signIn } from "./actions";
export function Login(){
 const [state,action,pending]=useActionState(signIn,{error:""});
 const [email,setEmail]=useState("");
 return <form action={action} className="fields">
  <label>Email<input name="email" type="email" autoComplete="username" value={email} onChange={event=>setEmail(event.target.value)} required maxLength={250}/></label>
  <label>Password<input name="password" type="password" autoComplete="current-password" required minLength={12} maxLength={200}/></label>
  {state.error&&<p role="alert" className="error">{state.error}</p>}
  <button className="btn btn-primary" disabled={pending}>{pending?"Signing in…":"Sign in"}</button>
 </form>;
}
