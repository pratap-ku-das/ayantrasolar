import type { ReactNode } from "react";
import "./workspace.css";
export const metadata={robots:{index:false,follow:false}};
export default function Layout({children}:{children:ReactNode}){return <div className="admin-root">{children}</div>;}
