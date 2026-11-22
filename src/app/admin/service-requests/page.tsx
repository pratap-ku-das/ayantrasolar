import { AdminPage } from "@/components/admin/admin-page";
export default function Page({searchParams}:{searchParams:Promise<{q?:string;kind?:string;page?:string}>}){
  return <AdminPage section="service-requests" searchParams={searchParams}/>;
}
