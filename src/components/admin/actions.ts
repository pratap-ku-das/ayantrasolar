"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { Prisma, Role, Status } from "@prisma/client";
import { db } from "@/lib/db";
import { can,checkPassword,currentStaff,endSession,limit,startSession } from "@/lib/security";
import { loginSchema, replyBody } from "@/lib/validation";
import { emailProvider, notifyCustomer } from "@/lib/notifications";
import { hashPassword } from "@/lib/password";
import { isSetupCodeCurrent, setupCodeDigest, setupSettingKey } from "@/lib/staff-setup";
const contentSchema=z.object({id:z.string().max(120),kind:z.enum(["products","projects","blog","faqs","testimonials"]),title:z.string().trim().min(3).max(160),body:z.string().trim().min(10).max(5000),image:z.string().max(160).regex(/^(?:|\/images\/[\w-]+\.webp)$/),published:z.boolean()});
function refreshPublicContent(kind:string){
 if(kind!=="testimonials")revalidatePath("/"+(kind==="faqs"?"faq":kind));
 if(kind==="projects")revalidatePath("/gallery");
 if(kind==="projects"||kind==="testimonials")revalidatePath("/");
}
export async function signIn(_: {error:string}, form:FormData) {
 const parsed=loginSchema.safeParse({email:form.get("email"),password:form.get("password")});
 if(!parsed.success)return {error:"Enter a valid staff email and a password of at least 12 characters."};
 const {password}=parsed.data,email=parsed.data.email.toLowerCase();
 try {
   if(!await limit("login",email,7)||!await limit("login-global","",80))return {error:"Too many attempts. Try again later."};
   const staff=await db().staff.findUnique({where:{email}});
   const match=checkPassword(password,staff?.passwordHash||("unregistered-account:"+"0".repeat(128)));
   if(!staff||!match)return {error:"The email or password is incorrect."};
   await startSession(staff.id);
 }catch{return {error:"Sign-in is temporarily unavailable."};}
 redirect("/admin/dashboard");
}
export async function signOut(){await endSession();redirect("/admin/login");}
const staffAccountSchema=z.object({
 email:z.string().trim().toLowerCase().pipe(z.email().max(250)),
 name:z.string().trim().min(2).max(100),
 password:z.string().min(14).max(200),
 role:z.enum(Role),
});
const setupSchema = staffAccountSchema.omit({role:true}).extend({
 code:z.string().trim().regex(/^[A-Za-z0-9_-]{32}$/),
 confirm:z.string().max(200),
}).refine(input=>input.password===input.confirm,{message:"The passwords do not match."});

export async function setupFirstAdministrator(_: {error:string}, form:FormData) {
 const input=setupSchema.safeParse({
  name:form.get("name"),email:form.get("email"),password:form.get("password"),
  confirm:form.get("confirm"),code:form.get("code"),
 });
 if(!input.success){
  const mismatch=input.error.issues.some(issue=>issue.message==="The passwords do not match.");
  return {error:mismatch?"The passwords do not match.":"Enter your details, the setup code and a password of at least 14 characters."};
 }
 const {name,email,password,code}=input.data;
 try{
  if(!await limit("staff-setup","",20))return {error:"Too many attempts. Try again later."};
  const codeDigest=setupCodeDigest(code);
  const staff=await db().$transaction(async tx=>{
   if(await tx.staff.count({where:{role:"ADMIN"}}))return null;
   const ticket=await tx.setting.findUnique({where:{key:setupSettingKey}});
   if(!ticket||!isSetupCodeCurrent(ticket.value)||!ticket.value.startsWith(codeDigest+":"))return null;
   const claimed=await tx.setting.deleteMany({where:{key:setupSettingKey,value:ticket.value}});
   if(!claimed.count)return null;
   const staff=await tx.staff.create({data:{name,email,passwordHash:hashPassword(password),role:"ADMIN"}});
   await tx.audit.create({data:{actor:staff.id,action:"first administrator created",recordId:staff.id}});
   return staff;
  });
  if(!staff)return {error:"The code is invalid or expired, or an administrator already exists."};
 }catch(error){
  const duplicate=error instanceof Prisma.PrismaClientKnownRequestError&&error.code==="P2002";
  return {error:duplicate?"That email already belongs to a staff account. Choose a different email.":"Setup could not be completed. Try again."};
 }
 redirect("/admin/login?setup=complete");
}
export async function createStaffAccount(_: {error:string;notice:string}, form:FormData){
 const manager=await currentStaff();
 if(!manager||!can(manager.role,"settings"))return {error:"Only administrators can create staff accounts.",notice:""};
 const result=staffAccountSchema.safeParse({
  email:form.get("email"),name:form.get("name"),password:form.get("password"),role:form.get("role"),
 });
 if(!result.success)return {error:"Enter a name, valid email, staff role, and a password of at least 14 characters.",notice:""};
 const {password,...profile}=result.data;
 try{
  await db().$transaction(async tx=>{
   const staff=await tx.staff.create({data:{...profile,passwordHash:hashPassword(password)}});
   await tx.audit.create({data:{actor:manager.id,action:"staff account created",recordId:staff.id}});
  });
 }catch(error){
  const duplicate=error instanceof Prisma.PrismaClientKnownRequestError&&error.code==="P2002";
  return {error:duplicate?"A staff account already uses this email.":"The account could not be created. Try again.",notice:""};
 }
 revalidatePath("/admin/settings");
 return {error:"",notice:`Staff account created for ${profile.email}.`};
}
export async function updateEnquiry(form:FormData){
 const staff=await currentStaff();
 if(!staff||!can(staff.role,"people"))throw new Error("Access denied");
 const data=z.object({id:z.string().min(1).max(120),status:z.enum(Status),assigneeId:z.string().max(120)}).parse({id:form.get("id"),status:form.get("status"),assigneeId:form.get("assigneeId")});
 await db().$transaction(async tx=>{
   if(data.assigneeId&&!(await tx.staff.findFirst({where:{id:data.assigneeId,role:{in:["ADMIN","OPERATOR"]}},select:{id:true}})))throw new Error("Staff member is unavailable");
   await tx.enquiry.update({where:{id:data.id},data:{status:data.status,assigneeId:data.assigneeId||null}});
   await tx.audit.create({data:{actor:staff.id,action:"enquiry updated",recordId:data.id}});
 });
 revalidatePath("/admin","layout");
}
export async function replyToEnquiry(id: string, _: { message: string; error: boolean; value?: string }, form: FormData) {
 const staff=await currentStaff();
 if(!staff||!can(staff.role,"people"))return {message:"Access denied.",error:true};
 const value=form.get("reply");
 const parsed=replyBody.safeParse(value);
 if(!parsed.success)return {message:parsed.error.issues[0].message,error:true,value:typeof value==="string"?value.slice(0,2000):""};
 const body=parsed.data;
 let saved=false;
 try{
   if(!await limit("staff-reply",staff.id,80))return {message:"Too many messages. Try again later.",error:true,value:body};
   const item=await db().enquiry.findUnique({where:{id},select:{id:true,kind:true,reference:true,email:true}});
   if(!item)return {message:"Request not found.",error:true,value:body};
   const shouldEmail=Boolean(item.email && emailProvider());
   const [entry]=await db().$transaction([
     db().requestMessage.create({data:{enquiryId:id,author:"STAFF",body,emailStatus:shouldEmail?"PENDING":"NOT_REQUESTED"}}),
     db().enquiry.update({where:{id},data:{updatedAt:new Date()}}),
     db().audit.create({data:{actor:staff.id,action:"customer reply posted",recordId:id}}),
   ]);
   saved=true;
   if(!shouldEmail){
     revalidatePath("/admin","layout");
     return {message:"Reply posted. The customer can read it in request tracking.",error:false};
   }
   const emailStatus=await notifyCustomer(item,entry.id);
   await db().requestMessage.update({where:{id:entry.id},data:{emailStatus}});
   revalidatePath("/admin","layout");
   return {message:emailStatus==="ACCEPTED"?"Reply posted. Email accepted for sending.":"Reply posted. Email could not be confirmed.",error:false};
 }catch{
   if(saved){
     revalidatePath("/admin","layout");
     return {message:"Reply posted. Email could not be confirmed.",error:false};
   }
   return {message:"The reply could not be saved. Try again.",error:true,value:body};
 }
}
export async function saveContent(form:FormData){
 const staff=await currentStaff();
 if(!staff||!can(staff.role,"content"))throw new Error("Access denied");
 const {id,...data}=contentSchema.parse({id:form.get("id")||"",kind:form.get("kind"),title:form.get("title"),body:form.get("body"),image:form.get("image")||"",published:form.get("published")==="on"});
 await db().$transaction(async tx=>{
   const item=id?await tx.content.update({where:{id,kind:data.kind},data}):await tx.content.create({data});
   await tx.audit.create({data:{actor:staff.id,action:id?"content updated":"content created",recordId:item.id}});
 });
 revalidatePath("/admin","layout");
 refreshPublicContent(data.kind);
}
export async function deleteContent(form:FormData){
 const staff=await currentStaff();
 if(!staff||!can(staff.role,"content"))throw new Error("Access denied");
 const id=z.string().max(120).parse(form.get("id"));
 const item=await db().$transaction(async tx=>{
   const deleted=await tx.content.delete({where:{id}});
   await tx.audit.create({data:{actor:staff.id,action:"content deleted",recordId:id}});
   return deleted;
 });
 revalidatePath("/admin","layout");
 refreshPublicContent(item.kind);
}
export async function saveSettings(form:FormData){
 const staff=await currentStaff();
 if(!staff||!can(staff.role,"settings"))throw new Error("Access denied");
 const value=z.union([z.literal(""),z.email().max(250)]).parse(form.get("notificationEmail"));
 await db().$transaction([
   db().setting.upsert({where:{key:"notificationEmail"},create:{key:"notificationEmail",value},update:{value}}),
   db().audit.create({data:{actor:staff.id,action:"notification setting updated",recordId:"notificationEmail"}}),
 ]);
 revalidatePath("/admin/settings");
}
