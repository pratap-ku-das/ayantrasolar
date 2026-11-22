import Link from "next/link";
import { redirect } from "next/navigation";
import { SetupForm } from "@/components/admin/setup-form";
import { db } from "@/lib/db";
import { currentStaff } from "@/lib/security";
import { isSetupCodeCurrent, setupSettingKey } from "@/lib/staff-setup";

export const metadata = { title: "Set up staff access" };

async function setupStatus() {
  try {
    const admin = await db().staff.findFirst({ where: { role: "ADMIN" }, select: { id: true } });
    if (admin) return "complete";
    const ticket = await db().setting.findUnique({ where: { key: setupSettingKey } });
    return isSetupCodeCurrent(ticket?.value) ? "ready" : "needs-code";
  } catch {
    return "unavailable";
  }
}

export default async function Page() {
  if (await currentStaff()) redirect("/admin/dashboard");
  const status = await setupStatus();
  return <main className="shell admin-signin">
    <Link href="/admin/login">Back to staff sign-in</Link>
    <section className="panel">
      <h1>Set up staff access</h1>
      {status==="complete"&&<p>An administrator account already exists. Sign in or ask your administrator to create your staff account.</p>}
      {status==="unavailable"&&<p role="alert">Staff setup is temporarily unavailable.</p>}
      {status==="needs-code"&&<p>Run <code>npm run db:setup-code</code> from the AYANTRA project folder to generate a one-time code, then refresh this page.</p>}
      {status==="ready"&&<><p>Choose the credentials for AYANTRA’s first administrator.</p><SetupForm/></>}
    </section>
  </main>;
}
