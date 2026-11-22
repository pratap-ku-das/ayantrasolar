import { NextResponse, type NextRequest } from "next/server";
export function proxy(request:NextRequest){
 if(["/admin/login","/admin/setup"].includes(request.nextUrl.pathname))return NextResponse.next();
 if(!/^[a-f0-9]{64}$/.test(request.cookies.get("ayantra_session")?.value||""))return NextResponse.redirect(new URL("/admin/login",request.url));
 return NextResponse.next();
}
export const config={matcher:"/admin/:path*"};
