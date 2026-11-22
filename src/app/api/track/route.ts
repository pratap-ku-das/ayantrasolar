import { createHash } from "node:crypto";
import { after } from "next/server";
import { db } from "@/lib/db";
import { notifyStaff } from "@/lib/notifications";
import { trackRequestSchema } from "@/lib/validation";
import { jsonBody, limit, sameOrigin } from "@/lib/security";
const reply=(body:object,status=200)=>Response.json(body,{status,headers:{"Cache-Control":"no-store"}});

export async function POST(request:Request) {
  if(!sameOrigin(request))return reply({error:"Refresh the page and try again."},403);
  const input=trackRequestSchema.safeParse(await jsonBody(request));
  if(!input.success)return reply({error:"Check your reference and mobile number."},400);
  try {
    const {message,messageId,...identity}=input.data;
    if(!await limit("track","",90)||!await limit("track-reference",identity.reference,12))return reply({error:"Too many attempts. Try again later."},429);
    if(message && !await limit("request-message",identity.reference,5))return reply({error:"Too many messages. Try again later."},429);
    const item=await db().enquiry.findFirst({
      where:identity,
      select:{id:true,kind:true,reference:true,status:true,updatedAt:true,message:true},
    });
    if(!item)return reply({error:"No matching request was found."},404);
    let sentId:string|undefined;
    const conversation=await db().$transaction(async tx=>{
      if(message&&messageId){
        const id=createHash("sha256").update(item.id+":"+messageId).digest("hex");
        const inserted=await tx.requestMessage.createMany({
          data:{id,enquiryId:item.id,author:"CUSTOMER",body:message},
          skipDuplicates:true,
        });
        if(inserted.count){
          await tx.enquiry.update({where:{id:item.id},data:{updatedAt:new Date()}});
          sentId=id;
        }
      }
      return tx.enquiry.findUniqueOrThrow({where:{id:item.id},select:{
        reference:true,status:true,updatedAt:true,message:true,replies:{
          orderBy:[{createdAt:"asc"},{id:"asc"}],
          select:{id:true,author:true,body:true,createdAt:true},
        },
      }});
    });
    if(sentId){
      const id=sentId;
      after(()=>notifyStaff({kind:item.kind,reference:item.reference,email:null},id));
    }
    const {message:originalMessage,replies:messages,...summary}=conversation;
    return reply({...summary,originalMessage,messages});
  }catch{return reply({error:"Your request could not be opened or refreshed right now."},503);}
}
