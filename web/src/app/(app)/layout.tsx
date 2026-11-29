import Image from "next/image";
import Link from "next/link";
import { can, FIELD_ROLES, requireUser, ROLE_LABEL, type Perm } from "@/lib/auth";
import { one } from "@/lib/db";
import { logout } from "./actions";
import { ThemeToggle } from "@/components/theme-toggle";
import { NavLinks } from "@/components/nav-links";
import { MobileNav } from "@/components/mobile-nav";

const NAV: { href: string; label: string; perm?: Perm }[] = [
  { href: "/", label: "Dashboard" },
  { href: "/work", label: "My work", perm: "calls.log" },
  { href: "/leads", label: "Leads" },
  { href: "/leads/distribute", label: "Split & assign", perm: "lead.assign" },
  { href: "/pipeline", label: "Pipeline" },
  { href: "/calling", label: "Calling Workspace", perm: "calls.log" },
  { href: "/followups", label: "Follow-ups" },
  { href: "/campaigns", label: "Campaigns", perm: "reports.view" },
  { href: "/sales", label: "Sales & Payments" },
  { href: "/reports", label: "Reports & MIS", perm: "reports.view" },
  { href: "/team", label: "Team", perm: "reports.view" },
  { href: "/jobs", label: "Background Jobs" },
  { href: "/audit", label: "Audit Log", perm: "audit.view" },
  { href: "/settings", label: "Settings", perm: "settings.manage" },
];

export default async function AppLayout({ children }: LayoutProps<"/">) {
  const u = await requireUser();
  const unread = (await one("SELECT COUNT(*) c FROM notifications WHERE user_id=? AND read_at IS NULL", [u.id]))!.c;
  // Front-line employees get a slim menu: their own work, leads, calls and follow-ups (plus pipeline and sales if they book sales).
  const slim = FIELD_ROLES.includes(u.role);
  const SLIM = ["/work", "/leads", "/calling", "/followups"];
  const nav = NAV.filter((n) => !n.perm || can(u, n.perm))
    .filter((n) => !slim || SLIM.includes(n.href) || (["/pipeline", "/sales"].includes(n.href) && can(u, "sales.manage")));
  const initials = u.name.split(/\s+/).map((w: string) => w[0]).slice(0, 2).join("").toUpperCase();

  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      {/* The sidebar is the logo's navy in light and dark mode alike: it is the product's anchor. */}
      <aside className="hidden bg-ink md:sticky md:top-0 md:flex md:h-screen md:w-60 md:shrink-0 md:flex-col">
        <div className="flex items-center justify-between px-4 py-3 md:py-5">
          <Link href="/" className="flex items-center gap-2.5" aria-label="GetOnDeal home">
            {/* White tile: the logo's navy half would disappear on the navy sidebar. */}
            <span className="grid size-9 place-items-center rounded-lg bg-white p-1"><Image src="/logo.png" alt="" width={28} height={28} priority /></span>
            <span className="font-display text-lg font-semibold tracking-tight text-white">GetOnDeal</span>
          </Link>
          <span className="text-xs text-[#a9b7d9] md:hidden">{u.name}</span>
        </div>
        <div className="md:min-h-0 md:flex-1 md:overflow-y-auto"><NavLinks items={nav} /></div>
        <div className="hidden items-center gap-2.5 border-t border-white/10 px-4 py-3 md:flex">
          <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-full bg-white/10 text-xs font-semibold text-white">{initials}</span>
          <div className="min-w-0">
            <div className="truncate text-sm font-medium text-white">{u.name}</div>
            <div className="truncate text-xs text-[#a9b7d9]">{ROLE_LABEL[u.role]}</div>
          </div>
        </div>
      </aside>
      <div className="min-w-0 flex-1">
        {/* Phone: a compact navy app bar (matches the status bar). Desktop: the search bar. */}
        <header className="sticky top-0 z-10 flex items-center gap-1 border-b border-white/10 bg-ink px-3 pb-2 pt-[calc(0.5rem+env(safe-area-inset-top))] md:gap-2 md:border-slate-200 md:bg-surface/85 md:px-4 md:py-2.5 md:backdrop-blur">
          <Link href={slim ? "/work" : "/"} className="flex min-w-0 flex-1 items-center gap-2 md:hidden" aria-label="GetOnDeal home">
            <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-white p-1"><Image src="/logo.png" alt="" width={24} height={24} priority /></span>
            <span className="truncate font-display text-base font-semibold tracking-tight text-white">GetOnDeal</span>
          </Link>
          <form action="/leads" className="relative hidden flex-1 md:block" role="search">
            <svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true" className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400"><circle cx="9" cy="9" r="5.5" /><path d="m13.5 13.5 3 3" /></svg>
            <input name="q" placeholder="Search name, mobile, business, Lead ID, campaign…" className="input max-w-lg pl-8" aria-label="Global search" />
          </form>
          <details className="md:hidden">
            <summary aria-label="Search leads" className="grid size-10 cursor-pointer list-none place-items-center rounded-full text-white active:bg-white/10 [&::-webkit-details-marker]:hidden">
              <svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true"><circle cx="9" cy="9" r="5.5" /><path d="m13.5 13.5 3 3" /></svg>
            </summary>
            <form action="/leads" role="search" className="absolute inset-x-0 top-full border-b border-slate-200 bg-surface p-3 shadow-lg">
              <input name="q" autoFocus placeholder="Search name, mobile, business, Lead ID…" className="input" aria-label="Search leads" />
            </form>
          </details>
          <Link href="/notifications" className="relative grid size-10 place-items-center rounded-full text-white active:bg-white/10 md:size-auto md:btn-ghost md:px-2.5 md:text-slate-700" aria-label={`Notifications (${unread} unread)`}>
            <svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 8a5 5 0 0 1 10 0c0 4 1.5 5 1.5 5h-13S5 12 5 8zM8.5 16.5a1.6 1.6 0 0 0 3 0" /></svg>
            {unread > 0 && <span className="badge absolute right-0 top-0 bg-red-600 text-white md:-right-1.5 md:-top-1.5">{unread}</span>}
          </Link>
          <div className="hidden md:block"><ThemeToggle /></div>
          <form action={logout} className="hidden md:block"><button className="btn-ghost">Log out</button></form>
        </header>
        <main className="mx-auto max-w-[1600px] space-y-5 p-4 pb-[calc(6rem+env(safe-area-inset-bottom))] md:p-6">{children}</main>
        <MobileNav items={nav} footer={<>
          <div className="min-w-0"><div className="truncate text-sm font-medium text-slate-900">{u.name}</div><div className="truncate text-xs text-slate-500">{ROLE_LABEL[u.role]}</div></div>
          <div className="flex shrink-0 items-center gap-2"><ThemeToggle /><form action={logout}><button className="btn-ghost">Log out</button></form></div>
        </>} />
      </div>
    </div>
  );
}
