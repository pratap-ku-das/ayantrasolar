import { PublicPage,pageMeta } from "@/components/pages/public-page";
export const metadata=pageMeta("contact");
export default async function Page({searchParams}:{searchParams:Promise<{subject?:string}>}){const params=await searchParams;return <PublicPage path="contact" subject={typeof params.subject==="string"?params.subject.slice(0,140):""}/>;}
