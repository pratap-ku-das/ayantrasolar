"use client";
import { useEffect,useRef,useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2 } from "lucide-react";
import type { z } from "zod";
import { requestSchema,type Kind } from "@/lib/validation";
import { whatsapp } from "@/config/company";
type Input=z.input<typeof requestSchema>;
type Result=z.output<typeof requestSchema>;
export function Enquiry({kind,subject=""}:{kind:Kind;subject?:string}){
 const [reference,setReference]=useState("");
 const [error,setError]=useState("");
 const success=useRef<HTMLHeadingElement>(null);
 useEffect(()=>{if(reference)success.current?.focus();},[reference]);
 const {register,handleSubmit,formState:{errors,isSubmitting}}=useForm<Input,unknown,Result>({resolver:zodResolver(requestSchema),defaultValues:{kind,subject,companyWebsite:"",consent:false,email:""}});
 async function submit(data:Result){
  setError("");
  try {
   const response=await fetch("/api/enquiries",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(data)});
   const result=await response.json();
   if(!response.ok){setError(result.error||"The request could not be saved.");return;}
   if(!result.reference){setError("The request could not be confirmed.");return;}
   setReference(result.reference);
  }catch{setError("We could not confirm the submission. Please check your connection or contact the team directly.");}
 }
 if(reference)return <section className="panel confirmation" aria-live="polite"><CheckCircle2 size={34}/><h2 tabIndex={-1} ref={success}>Your request was received</h2><p>Keep this reference and the mobile number you supplied.</p><output>{reference}</output><Link className="btn btn-primary" href={"/track-request?reference="+reference}>Track this request</Link></section>;
 return <form className="panel fields enquiry" onSubmit={handleSubmit(submit)} noValidate>
  <h2>Send your request</h2>
  <input type="hidden" {...register("kind")}/><div className="trap" aria-hidden="true"><label>Company website<input tabIndex={-1} autoComplete="off" {...register("companyWebsite")}/></label></div>
  <div className="field-grid">
   <label>Full name<input autoComplete="name" required {...register("name")} aria-invalid={Boolean(errors.name)} aria-describedby={errors.name?"err-name":undefined}/>{errors.name&&<small id="err-name" className="error">{errors.name.message}</small>}</label>
   <label>Mobile number<input type="tel" autoComplete="tel" required {...register("phone")} aria-invalid={Boolean(errors.phone)} aria-describedby={errors.phone?"err-phone":undefined}/>{errors.phone&&<small id="err-phone" className="error">{errors.phone.message}</small>}</label>
   <label>Email (optional)<input type="email" autoComplete="email" {...register("email")} aria-invalid={Boolean(errors.email)} aria-describedby={errors.email?"err-email":"email-help"}/>{errors.email?<small id="err-email" className="error">{errors.email.message}</small>:<small id="email-help" className="fine">Add an email to receive request updates.</small>}</label>
   <label>Town or district<input autoComplete="address-level2" required {...register("district")} aria-invalid={Boolean(errors.district)} aria-describedby={errors.district?"err-district":undefined}/>{errors.district&&<small id="err-district" className="error">{errors.district.message}</small>}</label>
  </div>
  <label>What is your request about?<input required {...register("subject")} aria-invalid={Boolean(errors.subject)} aria-describedby={errors.subject?"err-subject":undefined}/>{errors.subject&&<small id="err-subject" className="error">{errors.subject.message}</small>}</label>
  <label>Details<textarea rows={4} required {...register("message")} aria-invalid={Boolean(errors.message)} aria-describedby={errors.message?"err-message":undefined}/>{errors.message&&<small id="err-message" className="error">{errors.message.message}</small>}</label>
  <label className="check"><input type="checkbox" {...register("consent")} aria-describedby={errors.consent?"err-consent":undefined}/> I agree to be contacted about this request.</label>
  {errors.consent&&<small id="err-consent" className="error">{errors.consent.message}</small>}
  <p className="fine">Please leave out identity documents, bank details and passwords. <Link href="/privacy-policy">Privacy policy</Link></p>
  {error&&<p role="alert" className="error">{error} <a href={whatsapp}>Contact us on WhatsApp</a></p>}
  <button className="btn btn-primary" disabled={isSubmitting}>{isSubmitting?"Saving your request…":"Submit request"}</button>
 </form>;
}
