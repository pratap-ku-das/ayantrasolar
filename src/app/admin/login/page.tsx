import Link from "next/link";
import { redirect } from "next/navigation";
import { currentStaff } from "@/lib/security";
import { Login } from "@/components/admin/login";
import { db } from "@/lib/db";
export const metadata={title:"Staff sign-in"};
export default async function Page({searchParams}:{searchParams:Promise<{setup?:string}>}){
 if(await currentStaff())redirect("/admin/dashboard");
 const [params,admin]=await Promise.all([
  searchParams,
  Promise.resolve().then(()=>db().staff.findFirst({where:{role:"ADMIN"},select:{id:true}})).catch(()=>undefined),
 ]);
 return <main className="shell admin-signin"><Link href="/">AYANTRA website</Link><section className="panel"><h1>Staff sign-in</h1><p>{params.setup==="complete"&&admin?"Your administrator account was created. Use your new credentials to sign in.":"Access the AYANTRA operations workspace."}</p><Login/>
 {admin===null?<p className="fine"><Link href="/admin/setup">Set up the first administrator account</Link></p>:<p className="fine">Need a staff account? Ask an AYANTRA administrator to create one under Settings → Staff accounts.</p>}
 </section></main>;
}
