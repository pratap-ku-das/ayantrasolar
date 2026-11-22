import { PublicPage,pageMeta } from "@/components/pages/public-page";
export const metadata=pageMeta("track-request");
export default async function Page({searchParams}:{searchParams:Promise<{reference?:string}>}){const params=await searchParams;return <PublicPage path="track-request" reference={typeof params.reference==="string"?params.reference.slice(0,30):""}/>;}
