"use client";

import { useActionState } from "react";
import { createStaffAccount } from "./actions";

export function StaffAccountForm() {
  const [state, action, pending] = useActionState(createStaffAccount, { error: "", notice: "" });
  return <form className="fields" action={action} autoComplete="off">
    <div className="field-grid">
      <label>Staff name<input name="name" required minLength={2} maxLength={100} /></label>
      <label>Staff email<input name="email" type="email" required maxLength={250} /></label>
      <label>Staff role<select name="role" defaultValue="OPERATOR">
        <option value="OPERATOR">Operator</option>
        <option value="EDITOR">Editor</option>
        <option value="ADMIN">Administrator</option>
      </select></label>
      <label>Initial password<input name="password" type="password" required minLength={14} maxLength={200} autoComplete="new-password" /></label>
    </div>
    <p className="fine">Use at least 14 characters. Operators handle requests, editors manage content, and administrators also manage settings and staff accounts.</p>
    {state.error && <p role="alert" className="error">{state.error}</p>}
    {state.notice && <p role="status">{state.notice}</p>}
    <button className="btn btn-primary" disabled={pending}>{pending ? "Creating account…" : "Create staff account"}</button>
  </form>;
}
