import { AdminPage } from "@/components/admin/admin-page";
export default function Page({searchParams}:{searchParams:Promise<{q?:string;kind?:string;page?:string}>}){
  return <AdminPage section="loan-enquiries" searchParams={searchParams}/>;
}
