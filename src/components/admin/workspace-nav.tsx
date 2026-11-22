import Image from "next/image";
import Link from "next/link";
import { CalendarDays, ChevronDown, CircleHelp, ClipboardList, FileText, Images, LayoutDashboard, LogOut, Menu, Newspaper, Package, Settings, Wallet, Wrench } from "lucide-react";
import type { Role } from "@prisma/client";
import { adminSections } from "@/config/routes";
import { can } from "@/lib/security";
import { signOut } from "./actions";

const groups = [
  { label: "Overview", area: null, links: [["dashboard", LayoutDashboard]] },
  { label: "Customer requests", area: "people", links: [["enquiries", ClipboardList], ["quotations", FileText], ["site-surveys", CalendarDays], ["service-requests", Wrench], ["loan-enquiries", Wallet]] },
  { label: "Website content", area: "content", links: [["products", Package], ["projects", Images], ["blog", Newspaper], ["faqs", CircleHelp]] },
  { label: "Administration", area: "settings", links: [["settings", Settings]] },
] as const;

export function WorkspaceNav({ section, staff }: { section: string; staff: { name: string; role: Role } }) {
  const role = { ADMIN: "Administrator", OPERATOR: "Operator", EDITOR: "Editor" }[staff.role];
  const initials = staff.name.trim().split(/\s+/).slice(0, 2).map(word => Array.from(word)[0]).join("").toUpperCase();
  function links() {
    return <nav aria-label="Staff workspace">{groups.map(({ label, area, links }) =>
      (!area || can(staff.role, area)) && <div className="workspace-nav-group" key={label}>
        <p>{label}</p>
        {links.map(([key, Icon]) => <Link key={key} href={`/admin/${key}`} aria-current={key === section ? "page" : undefined}>
          <Icon size={18} aria-hidden="true"/><span>{adminSections[key]}</span>
        </Link>)}
      </div>
    )}</nav>;
  }
  function account() {
    return <div className="workspace-account">
      <div className="workspace-avatar" aria-hidden="true">{initials}</div>
      <div className="workspace-identity"><strong>{staff.name}</strong><small>{role}</small></div>
      <form action={signOut}><button type="submit" aria-label="Sign out" title="Sign out"><LogOut size={18} aria-hidden="true"/></button></form>
    </div>;
  }
  return <aside className="workspace-sidebar">
    <Link className="workspace-brand" href="/">
      <Image src="/brand/mark.webp" alt="" width={38} height={38}/>
      <span><strong>AYANTRA</strong><small>Staff workspace</small></span>
    </Link>
    <div className="workspace-desktop-nav">{links()}{account()}</div>
    <details className="workspace-mobile-nav">
      <summary><Menu size={19} aria-hidden="true"/> Menu <ChevronDown size={16} aria-hidden="true"/></summary>
      <div className="workspace-mobile-panel">{links()}{account()}</div>
    </details>
  </aside>;
}
