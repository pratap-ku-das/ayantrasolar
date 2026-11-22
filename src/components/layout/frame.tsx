import type { ReactNode } from "react";
import { Navigation } from "./navigation";
import { Footer } from "./footer";
export function Frame({children}:{children:ReactNode}){return <><a className="skip" href="#main">Skip to content</a><Navigation/><main id="main">{children}</main><Footer/></>}
