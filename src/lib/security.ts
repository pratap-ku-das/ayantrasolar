import "server-only";
import { randomBytes, createHash, createHmac, scryptSync, timingSafeEqual } from "node:crypto";
import { cookies, headers } from "next/headers";
import { db } from "./db";
import type { Role } from "@prisma/client";
export const cookieName="ayantra_session";
export function digest(value:string){return createHash("sha256").update(value).digest("hex");}
export function checkPassword(password:string, stored:string) {
  const [salt,hash]=stored.split(":");
  if(!salt||!hash||!/^[a-f0-9]{128}$/.test(hash)) return false;
  return timingSafeEqual(Buffer.from(hash,"hex"),scryptSync(password,salt,64));
}
export async function currentStaff() {
  const token=(await cookies()).get(cookieName)?.value;
  if(!token||!/^[a-f0-9]{64}$/.test(token)) return null;
  try {
    const session=await db().session.findUnique({where:{tokenHash:digest(token)},select:{expiresAt:true,staff:{select:{id:true,name:true,email:true,role:true}}}});
    return session&&session.expiresAt>new Date()?session.staff:null;
  } catch {return null;}
}
export function can(role:Role, area:"people"|"content"|"settings") {
  return role==="ADMIN"||(area==="people"&&role==="OPERATOR")||(area==="content"&&role==="EDITOR");
}
export async function startSession(staffId:string) {
  const token=randomBytes(32).toString("hex");
  const expiresAt=new Date(Date.now()+8*60*60*1000);
  const jar=await cookies(),old=jar.get(cookieName)?.value;
  await db().$transaction(async tx=>{
    if(old) await tx.session.deleteMany({where:{tokenHash:digest(old)}});
    await tx.session.create({data:{tokenHash:digest(token),staffId,expiresAt}});
    await tx.audit.create({data:{actor:staffId,action:"login",recordId:staffId}});
  });
  jar.set(cookieName,token,{httpOnly:true,sameSite:"strict",path:"/",secure:process.env.NODE_ENV==="production"&&process.env.LOCAL_PREVIEW!=="true",expires:expiresAt});
}
export async function endSession() {
  const jar=await cookies(), token=jar.get(cookieName)?.value;
  if(token) await db().session.deleteMany({where:{tokenHash:digest(token)}});
  jar.delete(cookieName);
}
export function sameOrigin(request:Request) {
  const origin=request.headers.get("origin");
  return Boolean(origin&&origin===(process.env.PUBLIC_ORIGIN||new URL(request.url).origin));
}
export async function limit(action:string, identifier:string, max:number, span=20*60*1000) {
  const secret=process.env.APP_SECRET;
  if(!secret||secret.length<32) throw new Error("APP_SECRET is required");
  const h=await headers();
  const ip=process.env.TRUST_PROXY==="true"?(h.get("x-real-ip")||h.get("x-forwarded-for")?.split(",")[0]?.trim()||"shared"):"shared";
  const bucket=Math.floor(Date.now()/span);
  const key=createHmac("sha256",secret).update(JSON.stringify([action,identifier,ip,bucket])).digest("hex");
  const expiresAt=new Date((bucket+1)*span);
  const records=await db().$queryRaw<{count:number}[]>`INSERT INTO "RateBucket" ("key","count","expiresAt")
    VALUES (${key},1,${expiresAt}) ON CONFLICT ("key") DO UPDATE SET "count"="RateBucket"."count"+1 RETURNING "count"`;
  return records[0].count<=max;
}
export async function jsonBody(request:Request):Promise<unknown>{
  const reader=request.body?.getReader();
  if(!reader)return null;
  let size=0;
  const chunks:Uint8Array[]=[];
  try {
    while(true){
      const chunk=await reader.read();
      if(chunk.done)break;
      size+=chunk.value.byteLength;
      if(size>16000){await reader.cancel();return null;}
      chunks.push(chunk.value);
    }
    return JSON.parse(Buffer.concat(chunks).toString("utf8"));
  }catch{return null;}
}
