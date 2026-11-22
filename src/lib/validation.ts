import { z } from "zod";
export const kinds = ["quote","survey","service","product","loan","contact","support","career"] as const;
export type Kind = typeof kinds[number];
export const phone = z.string().max(28).transform(value=>value.replace(/[^0-9]/g,"").replace(/^91(?=[6-9][0-9]{9}$)/,"")).pipe(z.string().regex(/^[6-9][0-9]{9}$/,"Enter a valid Indian mobile number."));
export const requestSchema = z.object({
  name:z.string().trim().min(2,"Enter your name.").max(100),
  phone,
  email:z.union([z.literal(""),z.email("Enter a valid email address.").max(250)]),
  district:z.string().trim().min(2,"Enter your town or district.").max(100),
  subject:z.string().trim().min(2,"Enter the service you need.").max(140),
  message:z.string().trim().min(10,"Add at least 10 characters.").max(2000),
  kind:z.enum(kinds),
  companyWebsite:z.literal("").optional(),
  consent:z.boolean().refine(Boolean,"Please confirm you agree to be contacted."),
});
export const trackSchema=z.object({reference:z.string().trim().toUpperCase().regex(/^AYA-[0-9A-F]{20}$/,"Enter the full AYANTRA reference."),phone});
export const replyBody=z.string().trim().min(2,"Enter a message.").max(2000,"Keep your message under 2,000 characters.");
export const trackRequestSchema=trackSchema.extend({message:replyBody.optional(),messageId:z.uuid().optional()})
  .refine(input=>Boolean(input.message)===Boolean(input.messageId));
export const loginSchema=z.object({email:z.email().max(250),password:z.string().min(12).max(200)});
