import Link from "next/link";
import { redirect } from "next/navigation";
import { Status } from "@prisma/client";
import { Activity, CalendarDays, ChevronDown, ClipboardList, Clock3, Inbox, ListChecks, Search, Download, ExternalLink, FileCheck, MessageSquare, Plus, UserRound, type LucideIcon } from "lucide-react";
import { db } from "@/lib/db";
import { adminSections } from "@/config/routes";
import { currentStaff,can } from "@/lib/security";
import { emailProvider } from "@/lib/notifications";
import { kinds } from "@/lib/validation";
import { deleteContent,saveContent,saveSettings,updateEnquiry } from "./actions";
import { ReplyForm } from "./reply-form";
import { StaffAccountForm } from "./staff-accounts";
import { WorkspaceNav } from "./workspace-nav";
export const adminKinds:Record<string,string>={quotations:"quote","site-surveys":"survey","service-requests":"service","loan-enquiries":"loan"};
const contentSections=["products","projects","blog","faqs"];
const descriptions:Record<string,string>={
 dashboard:"Review request activity and publication status.",
 enquiries:"Find and manage customer requests from every website form.",
 quotations:"Review quote requests and follow up with customers.",
 "site-surveys":"Review site visit requests, assign them to your team, and follow up with customers.",
 "service-requests":"Review maintenance and service requests and track their progress.",
 "loan-enquiries":"Review funding enquiries and keep customer follow-ups in one place.",
 products:"Manage the entries shown in AYANTRA’s product catalogue.",
 projects:"Manage published projects and approved customer testimonials.",
 blog:"Draft and publish updates for the AYANTRA website.",
 faqs:"Maintain answers to common customer questions.",
 settings:"Manage staff access and email notifications.",
};
const requestLinks:Record<string,{href:string;label:string}>={
 enquiries:{href:"/contact",label:"View contact form"},
 quotations:{href:"/get-quote",label:"View quote form"},
 "site-surveys":{href:"/book-site-survey",label:"View survey form"},
 "service-requests":{href:"/services/solar-servicing",label:"View solar servicing"},
 "loan-enquiries":{href:"/finance",label:"View finance page"},
};
export function statusText(s:string){return s.toLowerCase().replaceAll("_"," ").replace(/^./,x=>x.toUpperCase());}
async function ContentManager({kind}:{kind:string}){
 const items=await db().content.findMany({where:{kind},orderBy:{updatedAt:"desc"},take:80});
 return <>
  <details className="panel workspace-editor" open={!items.length}>
   <summary><Plus size={18} aria-hidden="true"/> New entry <ChevronDown size={17} aria-hidden="true"/></summary>
   <ContentEditor kind={kind}/>
  </details>
  {items.length>0&&<section className="workspace-rows" aria-label="Saved entries">{items.map(item=><details key={item.id} className="panel workspace-editor">
   <summary><span>{item.title}</span><span className="status" data-status={item.published?"RESOLVED":"RECEIVED"}>{item.published?"Published":"Draft"}</span><ChevronDown size={17} aria-hidden="true"/></summary>
   <ContentEditor kind={kind} item={item}/><form action={deleteContent}><input type="hidden" name="id" value={item.id}/><button className="btn btn-outline">Delete entry</button></form>
  </details>)}</section>}
 </>;
}
function ContentEditor({kind,item}:{kind:string;item?:{id:string;title:string;body:string;image:string|null;published:boolean}}){
 return <form action={saveContent} className="fields"><input type="hidden" name="kind" value={kind}/><input type="hidden" name="id" value={item?.id||""}/><label>Title<input name="title" required minLength={3} maxLength={160} defaultValue={item?.title}/></label><label>Content<textarea rows={5} name="body" minLength={10} maxLength={5000} required defaultValue={item?.body}/></label><label>Local image path (optional)<input name="image" pattern="(/images/[A-Za-z0-9_-]+\.webp)?" defaultValue={item?.image||""} placeholder="/images/commercial.webp"/></label><label className="check"><input type="checkbox" name="published" defaultChecked={item?.published}/> Publish on the website</label><button className="btn btn-primary">Save entry</button></form>;
}
type InboxParams = { q?: string; kind?: string; page?: string };
const emailLabels = {
 NOT_REQUESTED:"Website only", PENDING:"Email outcome pending", ACCEPTED:"Email accepted", FAILED:"Email unconfirmed",
};
const requestDate = new Intl.DateTimeFormat("en-IN", { dateStyle:"medium", timeStyle:"short", timeZone:"Asia/Kolkata" });

function Metric({name,value,icon:Icon,tone="blue"}:{name:string;value:number;icon:LucideIcon;tone?:"blue"|"amber"|"teal"}){
 return <article className="panel workspace-metric" data-tone={tone}>
  <div><p>{name}</p><strong>{value.toLocaleString("en-IN")}</strong></div>
  <span><Icon size={22} aria-hidden="true"/></span>
 </article>;
}

async function LeadManager({section,admin,filters}:{section:string;admin:boolean;filters:InboxParams}){
 const sectionKind=adminKinds[section];
 const kind=sectionKind || kinds.find(value=>value===filters.kind) || "";
 const q=typeof filters.q==="string"?filters.q.trim().slice(0,120):"";
 const requestedPage=Number(filters.page);
 const page=Number.isSafeInteger(requestedPage)&&requestedPage>0&&requestedPage<100000?requestedPage:1;
 const size=15;
 const search={contains:q,mode:"insensitive" as const};
 const where={...(kind&&{kind}),...(q&&{OR:[{reference:search},{name:search},{subject:search},{email:search},{phone:search}]})};
 const [items,staff,byStatus]=await Promise.all([
  db().enquiry.findMany({where,orderBy:[{updatedAt:"desc"},{id:"desc"}],skip:(page-1)*size,take:size,include:{replies:{orderBy:[{createdAt:"asc"},{id:"asc"}]}}}),
  db().staff.findMany({where:{role:{in:["ADMIN","OPERATOR"]}},select:{id:true,name:true}}),
  db().enquiry.groupBy({by:["status"],where,_count:true}),
 ]);
 const count=byStatus.reduce((total,row)=>total+row._count,0);
 const statusCount=(...statuses: Status[])=>byStatus.reduce((total,row)=>statuses.includes(row.status)?total+row._count:total,0);
 const searching=Boolean(q||kind&&!sectionKind);
 const requestLink=requestLinks[section];
 const provider=emailProvider();
 const pages=Math.max(1,Math.ceil(count/size));
 function pageLink(number:number){
  const params=new URLSearchParams({page:String(number)});
  if(q)params.set("q",q);
  if(kind&&!sectionKind)params.set("kind",kind);
  return `/admin/${section}?${params}`;
 }
 return <>
  <div className="workspace-metrics">
   <Metric name={searching?"Matching requests":"Total requests"} value={count} icon={ClipboardList}/>
   <Metric name="Awaiting review" value={statusCount("RECEIVED")} icon={Clock3} tone="amber"/>
   <Metric name={section==="site-surveys"?"Scheduled":"In progress"} value={section==="site-surveys"?statusCount("SCHEDULED"):statusCount("IN_REVIEW","SCHEDULED")} icon={section==="site-surveys"?CalendarDays:ListChecks} tone="teal"/>
  </div>
  <section className="panel workspace-queue" aria-labelledby="request-queue-title">
   <div className="workspace-queue-head">
    <div><h2 id="request-queue-title">{section==="site-surveys"?"Survey requests":"Request queue"}</h2><p>{count} {count===1?"request":"requests"} found</p></div>
    {admin&&<a className="btn btn-outline" href={"/api/admin/export"+(kind?"?kind="+kind:"")}><Download size={17} aria-hidden="true"/> Export CSV</a>}
   </div>
   <form className="fields workspace-filters" method="get" action={`/admin/${section}`}>
    <label>Search requests<span className="workspace-search"><Search size={18} aria-hidden="true"/><input name="q" defaultValue={q} maxLength={120} placeholder="Reference, name, subject, phone or email"/></span></label>
    {!sectionKind&&<label>Request type<select name="kind" defaultValue={kind}><option value="">All request types</option>{kinds.map(value=><option key={value} value={value}>{statusText(value)}</option>)}</select></label>}
    <div className="thread-actions"><button className="btn btn-primary">Search</button>{searching&&<Link className="btn btn-outline" href={`/admin/${section}`}>Clear</Link>}</div>
   </form>
   {items.length===0&&<div className="workspace-empty">
    <span className="workspace-empty-icon">{section==="site-surveys"?<CalendarDays size={31} aria-hidden="true"/>:<Inbox size={31} aria-hidden="true"/>}</span>
    <h3>{count?"No requests on this page":searching?"No matching requests":section==="site-surveys"?"No site surveys yet":"No requests yet"}</h3>
    <p>{count?"Go back to an earlier page.":searching?"Try a different search or clear your filters.":section==="site-surveys"?"New requests from the website’s site survey form will appear here.":"New customer requests will appear here as they arrive."}</p>
    {!count&&!searching&&requestLink&&<Link className="btn btn-outline" href={requestLink.href}>{requestLink.label} <ExternalLink size={15} aria-hidden="true"/></Link>}
   </div>}
  </section>
  {items.map(item=><article className="panel lead workspace-request" key={item.id}>
  <div className="between"><h2>{item.subject}</h2><span className="status" data-status={item.status}>{statusText(item.status)}</span></div>
  <p className="workspace-request-reference">{item.reference} · {statusText(item.kind)} · {item.district} · <time dateTime={item.createdAt.toISOString()}>{requestDate.format(item.createdAt)} IST</time></p>
  <div className="workspace-contact"><UserRound size={17} aria-hidden="true"/><strong>{item.name}</strong><a href={"tel:+91"+item.phone}>{item.phone}</a>{item.email&&<a href={"mailto:"+item.email}>{item.email}</a>}</div>
  <p className="preserve workspace-message">{item.message}</p>
  <form action={updateEnquiry} className="lead-controls"><input type="hidden" name="id" value={item.id}/><label>Status<select name="status" defaultValue={item.status}>{Object.values(Status).map(status=><option key={status} value={status}>{statusText(status)}</option>)}</select></label><label>Assigned to<select name="assigneeId" defaultValue={item.assigneeId||""}><option value="">Unassigned</option>{staff.map(person=><option key={person.id} value={person.id}>{person.name}</option>)}</select></label><button className="btn btn-primary">Save changes</button></form>
  <details className="inbox-conversation" open={q.toUpperCase()===item.reference}>
   <summary><MessageSquare size={17} aria-hidden="true"/> Conversation and reply ({item.replies.length}) <ChevronDown size={16} aria-hidden="true"/></summary>
   {item.replies.length>0&&<ol className="request-thread">{item.replies.map(entry=><li key={entry.id} data-author={entry.author}>
    <div className="between"><strong>{entry.author==="CUSTOMER"?"Customer":"AYANTRA"}</strong><time className="fine" dateTime={entry.createdAt.toISOString()}>{requestDate.format(entry.createdAt)}</time></div>
    <p>{entry.body}</p>
    {entry.author==="STAFF"&&<small className="fine">{emailLabels[entry.emailStatus]}</small>}
   </li>)}</ol>}
   <ReplyForm id={item.id} email={item.email} provider={provider}/>
  </details>
  </article>)}
  {(pages>1||page>1)&&<div className="thread-actions">
    {page>1&&<Link className="btn btn-outline" href={pageLink(Math.min(page-1,pages))}>Previous</Link>}
    <span>Page {page} of {pages}</span>
    {page<pages&&<Link className="btn btn-outline" href={pageLink(page+1)}>Next</Link>}
  </div>}
 </>;
}
async function Dashboard({people,settings}:{people:boolean;settings:boolean}){
 const [enquiries,contents,audit]=await Promise.all([people?db().enquiry.groupBy({by:["status"],_count:true}):Promise.resolve([]),db().content.count({where:{published:true}}),settings?db().audit.findMany({take:30,orderBy:{createdAt:"desc"}}):Promise.resolve([])]);
 const total=enquiries.reduce((count,row)=>count+row._count,0);
 return <>
  <div className="workspace-metrics">
   {people&&<><Metric name="Total requests" value={total} icon={Inbox}/><Metric name="Awaiting review" value={enquiries.find(row=>row.status==="RECEIVED")?._count??0} icon={Clock3} tone="amber"/></>}
   <Metric name="Published entries" value={contents} icon={FileCheck} tone="teal"/>
  </div>
  {people&&<section className="panel workspace-queue">
   <div className="workspace-queue-head"><h2>Request activity</h2><Link className="btn btn-primary" href="/admin/enquiries">Open enquiries</Link></div>
   <ul className="workspace-status-list">{Object.values(Status).map(status=><li key={status}>
    <span className="status" data-status={status}>{statusText(status)}</span>
    <strong>{enquiries.find(row=>row.status===status)?._count??0}</strong>
   </li>)}</ul>
  </section>}
  {settings&&<section className="panel workspace-audit">
   <div className="workspace-queue-head"><h2><Activity size={20} aria-hidden="true"/> Audit log</h2></div>
   {audit.length===0?<p>No activity recorded.</p>:<ul className="clean-list">{audit.map(row=><li key={row.id}><div><strong>{statusText(row.action)}</strong><small>{row.recordId}</small></div><time dateTime={row.createdAt.toISOString()}>{requestDate.format(row.createdAt)} IST</time></li>)}</ul>}
  </section>}
 </>;
}
export async function AdminPage({section,searchParams}:{section:string;searchParams?:Promise<InboxParams>}){
 const staff=await currentStaff();
 if(!staff)redirect("/admin/login");
 const area=section==="settings"?"settings":contentSections.includes(section)?"content":"people";
 const allowed=section==="dashboard"||can(staff.role,area);
 let body;
 if(allowed){
   if(section==="dashboard")body=<Dashboard people={can(staff.role,"people")} settings={staff.role==="ADMIN"}/>;
   else if(area==="content")body=<><ContentManager kind={section}/>{section==="projects"&&<section className="admin-main"><h2>Customer testimonials</h2><p>Publish only testimonials you have verified and have permission to use.</p><ContentManager kind="testimonials"/></section>}</>;
   else if(area==="people")body=<LeadManager section={section} admin={staff.role==="ADMIN"} filters={await searchParams ?? {}}/>;
   else {
     const [setting,accounts]=await Promise.all([
       db().setting.findUnique({where:{key:"notificationEmail"}}),
       db().staff.findMany({orderBy:{name:"asc"},select:{id:true,name:true,email:true,role:true}}),
     ]);
     const provider=emailProvider();
     body=<>
       <section className="panel fields" aria-labelledby="staff-account-heading">
         <h2 id="staff-account-heading">Staff accounts</h2>
         <StaffAccountForm/>
         <ul className="clean-list" aria-label="Existing staff accounts">
           {accounts.map(account=><li key={account.id}><strong>{account.name}</strong> · {account.email} · {statusText(account.role)}</li>)}
         </ul>
       </section>
       <form className="panel fields" action={saveSettings}><h2>Email notifications</h2><label>Notification email override<input type="email" name="notificationEmail" defaultValue={setting?.value||""}/></label><p>Leave empty to route staff notifications to the company mailbox for each request type.</p><p>{provider?`${provider} is configured for request emails.`:"Email sending is unconfigured. Requests and replies still appear in the website inbox."}</p><button className="btn btn-primary">Save settings</button></form>
     </>;
   }
 }
 const title=adminSections[section];
 return <div className="staff-workspace">
  <a className="skip" href="#workspace-content">Skip to content</a>
  <WorkspaceNav section={section} staff={staff}/>
  <main className="admin-main workspace-main" id="workspace-content">
   <header className="workspace-heading">
    <div>
     <p className="workspace-category">{section==="dashboard"?"Overview":area==="people"?"Customer requests":area==="content"?"Website content":"Administration"}</p>
     <h1>{title}</h1>
     <p>{descriptions[section]}</p>
    </div>
    <Link className="btn btn-outline" href="/">View website <ExternalLink size={16} aria-hidden="true"/></Link>
   </header>
   {allowed?body:<div className="panel"><p role="alert">Your staff role does not have access to this section.</p></div>}
  </main>
 </div>;
}
