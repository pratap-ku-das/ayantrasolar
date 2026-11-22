import { expect,test } from "@playwright/test";
import { routes,adminSections } from "../../src/config/routes";
test("every public route responds with its expected heading",async({request})=>{
 const home=await request.get("/");
 expect(home.ok()).toBeTruthy();
 expect(await home.text()).toContain("Powering a cleaner,");
 const entries=Object.entries(routes);
 for(let index=0;index<entries.length;index+=5)await Promise.all(entries.slice(index,index+5).map(async([route,item])=>{
  const response=await request.get("/"+route,{timeout:35000});
  expect(response.status(),route).toBe(200);
  expect(await response.text(),route).toContain(item.title.replaceAll("&","&amp;"));
 }));
 const sitemap=await request.get("/sitemap.xml");
 expect((await sitemap.text()).match(/<loc>/g)?.length).toBe(44);
 expect((await request.get("/robots.txt")).ok()).toBeTruthy();
});
test("layout fits phone, tablet and desktop; mobile menu, theme and product filters work",async({page})=>{
 for(const width of [320,390,768,1024,1440]){
  await page.setViewportSize({width,height:900});
  for(const route of ["/","/products","/finance/home-loan","/solar-calculator","/get-quote"]){
   await page.goto(route);await expect(page.locator("main h1")).toBeVisible();
   expect(await page.evaluate(()=>document.documentElement.scrollWidth),route+" "+width).toBeLessThanOrEqual(width);
  }
 }
 await page.setViewportSize({width:390,height:820});
 await page.goto("/");
 await page.getByRole("button",{name:"Open navigation"}).click();
 const nav=page.getByRole("navigation",{name:"Mobile navigation"});
 await nav.getByText("Products",{exact:true}).click();
 await nav.getByRole("link",{name:"All products"}).click();
 await expect(page).toHaveURL(/\/products$/);
 await page.getByRole("button",{name:"EV",exact:true}).click();
 await expect(page.getByRole("heading",{name:"EV scooters",exact:true})).toBeVisible();
 await expect(page.getByRole("heading",{name:"Solar kits",exact:true})).toHaveCount(0);
 await page.getByRole("button",{name:"Toggle dark theme"}).click();
 await expect(page.locator("html")).toHaveAttribute("data-theme","dark");
 await page.reload();
 await expect(page.locator("html")).toHaveAttribute("data-theme","dark");
});
test("the solar planning stages, calculator and diagrams respond to user changes",async({page})=>{
 await page.goto("/");
 const stages=page.getByRole("group",{name:"Solar planning stage"});
 await expect(stages.getByRole("button",{name:"Estimate"})).toHaveAttribute("aria-pressed","true");
 await stages.getByRole("button",{name:"Plan",exact:true}).click();
 await expect(page.getByRole("heading",{name:"Turn your estimate into a roof plan."})).toBeVisible();
 await expect(page.locator(".journey-info").getByRole("link")).toHaveAttribute("href","/book-site-survey");
 await stages.getByRole("button",{name:"Maintain",exact:true}).click();
 await expect(page.locator(".journey-info").getByRole("link")).toHaveAttribute("href","/services/solar-servicing");
 await expect(page.locator(".system-options .system-option")).toHaveCount(3);
 await page.goto("/solar-calculator");
 await expect(page.getByText("2.5 kWp",{exact:true})).toBeVisible();
 await page.getByRole("spinbutton",{name:"Usable roof area"}).fill("150");
 await expect(page.getByText("1.5 kWp",{exact:true})).toBeVisible();
 await page.getByLabel("System preference").selectOption("off-grid");
 await expect(page.getByText("Unavailable",{exact:true})).toBeVisible();
 await page.goto("/solar-solutions/hybrid");
 await expect(page.getByRole("button",{name:"Hybrid",exact:true})).toHaveAttribute("aria-pressed","true");
 await page.getByRole("button",{name:"Off-grid",exact:true}).click();
 await expect(page.getByText(/Storage and load management/)).toBeVisible();
});
test("solar studio opens, offers a fallback when WebGL is disabled and can close",async({page})=>{
 await page.addInitScript(()=>{const get=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(this:HTMLCanvasElement,type:string,...args:unknown[]){return type.includes("webgl")?null:Reflect.apply(get,this,[type,...args]);} as typeof get;});
 await page.goto("/");
 await page.getByRole("button",{name:"Explore the solar house"}).click();
 const dialog=page.getByRole("dialog",{name:"Solar house studio"});
 await expect(dialog).toBeVisible();
 await expect(dialog.getByText(/Live 3D is unavailable/)).toBeVisible();
 await dialog.getByRole("button",{name:"Close",exact:true}).click();
 await expect(dialog).toHaveCount(0);
});
test("unauthenticated staff routes and CSV are protected",async({request})=>{
 for(const section of Object.keys(adminSections)){
  const response=await request.get("/admin/"+section,{maxRedirects:0});
  expect(response.status()).toBe(307);
  expect(response.headers().location).toContain("/admin/login");
 }
 expect((await request.get("/api/admin/export")).status()).toBe(403);
});
test("a real saved quote is trackable and authorised staff can update it",async({page,request})=>{
 const email=process.env.AYANTRA_QA_EMAIL,password=process.env.AYANTRA_QA_PASSWORD;
 test.skip(!email||!password,"Run with an isolated database and a disposable administrator.");
 await page.goto("/get-quote");
 await page.getByLabel("Full name").fill("AYANTRA QA Synthetic");
 await page.getByLabel("Mobile number").fill("9999900427");
 await page.getByLabel("Town or district").fill("Jajpur");
 await page.getByLabel("Details").fill("Synthetic browser check of the enquiry and tracking pipeline.");
 await page.getByLabel("I agree to be contacted").check();
 await page.getByRole("button",{name:"Submit request"}).click();
 await expect(page.getByRole("heading",{name:"Your request was received"})).toBeVisible();
 const reference=await page.locator("output").innerText();
 expect(reference).toMatch(/^AYA-[A-F0-9]{20}$/);
 await page.getByRole("link",{name:"Track this request"}).click();
 await page.getByLabel("Mobile number").fill("9999900427");
 await page.getByRole("button",{name:"Check status"}).click();
 await expect(page.getByText("received",{exact:true})).toBeVisible();
 await expect(page.getByText("Synthetic browser check of the enquiry and tracking pipeline.")).toBeVisible();
 const followUp="Could you check roof access before scheduling?";
 await page.getByLabel("Message AYANTRA").fill(followUp);
 await page.getByRole("button",{name:"Send message"}).click();
 await expect(page.getByText("Your message was sent to AYANTRA.")).toBeVisible();
 await expect(page.getByText(followUp)).toBeVisible();
 await page.goto("/admin/login");
 await page.getByLabel("Email",{exact:true}).fill(email!);
 await page.getByLabel("Password",{exact:true}).fill(password!);
 await page.getByRole("button",{name:"Sign in",exact:true}).click();
 await expect(page).toHaveURL(/\/admin\/dashboard$/);
 for(const [section,label] of Object.entries(adminSections)){
  const panel=await page.request.get("/admin/"+section,{maxRedirects:0});
  expect(panel.status(),section).toBe(200);
  expect(await panel.text(),section).toContain(label);
 }
 await page.getByRole("link",{name:"Quotations",exact:true}).click();
 const lead=page.locator("article.lead").filter({hasText:reference});
 await lead.getByLabel("Status").selectOption("IN_REVIEW");
 await lead.getByLabel("Assigned to").selectOption({label:email!.split("@")[0]});
 await lead.getByRole("button",{name:"Save changes"}).click();
 await expect(lead.locator(".status")).toContainText("In review");
 await page.goto("/admin/enquiries");
 await page.getByLabel("Search requests").fill(reference);
 await page.getByRole("button",{name:"Search",exact:true}).click();
 await expect(page.getByText("1 request found")).toBeVisible();
 await expect(lead.getByText(followUp)).toBeVisible();
 const staffReply="We will confirm access during the site survey.";
 await lead.getByLabel("Reply to customer").fill(staffReply);
 await lead.getByRole("button",{name:"Post reply"}).click();
 await expect(lead.getByText("Reply posted. The customer can read it in request tracking.")).toBeVisible();
 await expect(lead.getByText(staffReply,{exact:true})).toBeVisible();
 const csv=await page.request.get("/api/admin/export?kind=quote");
 expect(csv.ok()).toBeTruthy();
 expect(await csv.text()).toContain(reference);
 const status=await request.post("/api/track",{headers:{Origin:new URL(page.url()).origin},data:{reference,phone:"9999900427"}});
 expect(status.ok()).toBeTruthy();
 expect(await status.json()).toMatchObject({reference,status:"IN_REVIEW",messages:[
  {author:"CUSTOMER",body:followUp},{author:"STAFF",body:staffReply},
 ]});
 const wrongPhone=await request.post("/api/track",{headers:{Origin:new URL(page.url()).origin},data:{reference,phone:"9999900428"}});
 expect(wrongPhone.status()).toBe(404);
 await page.goto("/track-request?reference="+reference);
 await page.getByLabel("Mobile number").fill("9999900427");
 await page.getByRole("button",{name:"Check status"}).click();
 await expect(page.getByText(staffReply)).toBeVisible();
 const origin=new URL(page.url()).origin;
 const retry={reference,phone:"9999900427",message:"This message must only be saved once.",messageId:crypto.randomUUID()};
 for(let attempt=0;attempt<2;attempt++){
  const response=await request.post("/api/track",{headers:{Origin:origin},data:retry});
  expect(response.ok()).toBeTruthy();
  const {messages}=await response.json();
  expect(messages.filter((entry:{body:string})=>entry.body===retry.message)).toHaveLength(1);
 }
 const group="AYANTRA QA Inbox "+crypto.randomUUID();
 const types=["quote","survey","service","product","loan","contact","support","career"];
 for(const [index,kind] of types.entries()){
  const response=await request.post("/api/enquiries",{headers:{Origin:origin},data:{
   name:group,phone:"999990052"+index,email:"",district:"Jajpur",
   subject:group+" "+kind,message:"Synthetic test of every request type.",kind,consent:true,
  }});
  expect(response.status(),kind).toBe(201);
 }
 await page.goto("/admin/enquiries?q="+encodeURIComponent(group));
 await expect(page.getByText("8 requests found")).toBeVisible();
 await page.getByLabel("Request type").selectOption("product");
 await page.getByRole("button",{name:"Search",exact:true}).click();
 await expect(page.getByText("1 request found")).toBeVisible();
 await expect(page.getByRole("heading",{name:group+" product"})).toBeVisible();
});
