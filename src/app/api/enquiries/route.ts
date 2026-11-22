import { randomBytes } from "node:crypto";
import { after } from "next/server";
import { db } from "@/lib/db";
import { requestSchema } from "@/lib/validation";
import { jsonBody, limit, sameOrigin } from "@/lib/security";
import { notifyCustomer, notifyStaff } from "@/lib/notifications";
export async function POST(request:Request) {
  if(!sameOrigin(request)) return Response.json({error:"Refresh the page and try again."},{status:403});
  const input=requestSchema.safeParse(await jsonBody(request));
  if(!input.success)return Response.json({error:"Check your details and try again."},{status:400});
  try {
    if(!await limit("enquiry",input.data.phone,6)||!await limit("enquiry-global","",120)) return Response.json({error:"Too many attempts. Please try again later."},{status:429});
    const {kind,phone,name,email,district,subject,message}=input.data;
    const reference="AYA-"+randomBytes(10).toString("hex").toUpperCase();
    const item=await db().enquiry.create({data:{kind,phone,name,email:email||null,district,subject,message,reference}});
    after(async () => {
      await Promise.allSettled([notifyStaff(item), notifyCustomer(item)]);
    });
    return Response.json({reference},{status:201,headers:{"Cache-Control":"no-store"}});
  } catch {return Response.json({error:"Your request could not be saved. Try again or contact us directly."},{status:503});}
}
