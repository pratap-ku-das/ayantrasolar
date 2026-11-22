import { db } from "@/lib/db";
import { currentStaff } from "@/lib/security";
import { kinds } from "@/lib/validation";
const cell=(value:unknown)=>{
 const string=String(value??"");
 return '"'+(/^[\s=+@-]/.test(string)?"'":"")+string.replaceAll('"','""')+'"';
};
export async function GET(request:Request){
 const staff=await currentStaff();
 if(staff?.role!=="ADMIN")return new Response("Forbidden",{status:403});
 const kind=new URL(request.url).searchParams.get("kind");
 if(kind&&!kinds.some(value=>value===kind))return new Response("Unknown request type",{status:400});
 const rows=await db().enquiry.findMany({where:kind?{kind}:{},orderBy:{createdAt:"desc"},take:5000});
 await db().audit.create({data:{actor:staff.id,action:"enquiry CSV exported",recordId:kind||"all"}});
 const csv=[["Reference","Kind","Name","Phone","Email","District","Subject","Status","Created"],...rows.map(row=>[row.reference,row.kind,row.name,row.phone,row.email,row.district,row.subject,row.status,row.createdAt.toISOString()])].map(row=>row.map(cell).join(",")).join("\r\n");
 return new Response(csv,{headers:{"Content-Type":"text/csv; charset=utf-8","Content-Disposition":"attachment; filename=ayantra-enquiries.csv","Cache-Control":"no-store"}});
}
