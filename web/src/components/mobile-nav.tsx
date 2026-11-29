"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { ICONS } from "./nav-links";

// Phone-only app chrome: a tab bar at the bottom (thumb reach) and a "More" sheet for everything else.
const TABS: [href: string, label: string][] = [["/", "Home"], ["/work", "My work"], ["/leads", "Leads"], ["/calling", "Calling"], ["/followups", "Follow-ups"]];

export function MobileNav({ items, footer }: { items: { href: string; label: string }[]; footer: ReactNode }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!open) return;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [open]);

  const tabs = TABS.filter(([h]) => items.some((n) => n.href === h)).slice(0, 4);
  const match = (h: string) => (h === "/" ? path === "/" : path === h || path.startsWith(h + "/"));
  const best = items.filter((n) => match(n.href)).sort((a, b) => b.href.length - a.href.length)[0]?.href;
  const inTabs = tabs.some(([h]) => h === best);
  const cell = (on: boolean) => `flex min-h-14 flex-col items-center justify-center gap-0.5 text-[11px] font-medium ${on ? "text-indigo-700" : "text-slate-500"}`;
  const pill = (on: boolean) => `grid h-7 w-14 place-items-center rounded-full transition-colors [&>svg]:size-[22px] ${on ? "bg-indigo-100" : ""}`;

  return (
    <>
      <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-20 border-t border-slate-200 bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden">
        <div className="grid" style={{ gridTemplateColumns: `repeat(${tabs.length + 1}, minmax(0, 1fr))` }}>
          {tabs.map(([h, label]) => (
            <Link key={h} href={h} aria-current={h === best ? "page" : undefined} className={cell(h === best)}>
              <span className={pill(h === best)}>{ICONS[h]}</span>{label}
            </Link>
          ))}
          <button type="button" onClick={() => setOpen(true)} aria-haspopup="dialog" aria-expanded={open} className={cell(!inTabs && !open)}>
            <span className={pill(!inTabs)}>
              <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><circle cx="4.5" cy="10" r="1.6" /><circle cx="10" cy="10" r="1.6" /><circle cx="15.5" cy="10" r="1.6" /></svg>
            </span>More
          </button>
        </div>
      </nav>

      {open && (
        <div className="fixed inset-0 z-30 md:hidden">
          <button type="button" aria-label="Close menu" onClick={() => setOpen(false)} className="absolute inset-0 bg-black/50" />
          <div role="dialog" aria-modal="true" aria-label="Menu" className="absolute inset-x-0 bottom-0 max-h-[85vh] overflow-y-auto rounded-t-2xl bg-surface p-4 pb-[calc(1rem+env(safe-area-inset-bottom))] shadow-xl">
            <div aria-hidden="true" className="mx-auto mb-3 h-1 w-10 rounded-full bg-slate-300" />
            <ul className="grid grid-cols-2 gap-2">
              {items.map((n) => (
                <li key={n.href}>
                  <Link href={n.href} onClick={() => setOpen(false)} aria-current={n.href === best ? "page" : undefined}
                    className={`flex min-h-12 items-center gap-2.5 rounded-lg border px-3 text-sm ${n.href === best ? "border-indigo-300 bg-indigo-50 font-medium text-indigo-700" : "border-slate-200 text-slate-700"}`}>
                    {ICONS[n.href]}<span className="truncate">{n.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
            <div className="mt-4 flex items-center justify-between gap-3 border-t border-slate-200 pt-4">{footer}</div>
          </div>
        </div>
      )}
    </>
  );
}
