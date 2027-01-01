"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { useLife } from "@/lib/store";
import { yearProgress } from "@/lib/progress";
import { Ring } from "./charts";

const groups = [
  {
    label: "The year",
    links: [
      ["/", "Today"],
      ["/planner", "Planner"],
      ["/year", "Year at a glance"],
      ["/goals", "Goals"],
      ["/vision", "Vision board"],
    ],
  },
  {
    label: "Life",
    links: [
      ["/faith", "Faith"],
      ["/marriage", "Marriage & wedding"],
      ["/home", "Home & finances"],
      ["/business", "Business"],
      ["/beauty", "Beauty & hair"],
      ["/health", "Health"],
      ["/growth", "Personal growth"],
    ],
  },
  {
    label: "Keepsakes",
    links: [
      ["/journal", "Journal"],
      ["/review", "Year in review"],
      ["/settings", "Settings"],
    ],
  },
];

function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  return (
    <>
      {groups.map((group) => (
        <div className="nav-group" key={group.label}>
          <div className="nav-label">{group.label}</div>
          {group.links.map(([href, label]) => {
            const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
            return (
              <Link key={href} href={href} className={`nav-link ${active ? "active" : ""}`} onClick={onNavigate}>
                <span className="nav-dot" />
                {label}
              </Link>
            );
          })}
        </div>
      ))}
    </>
  );
}

export function Shell({ children }: { children: React.ReactNode }) {
  const { state, ready, savedAt, update } = useLife();
  const pathname = usePathname();
  const [menu, setMenu] = useState(false);
  const progress = yearProgress(state);

  if (!ready) {
    return (
      <div className="intro">
        <div>
          <div className="brand-kicker">The Year of Becoming</div>
          <h1 className="hero-title" style={{ marginTop: 12 }}>Opening your year</h1>
        </div>
      </div>
    );
  }

  if (!state.seenIntro && pathname === "/") {
    return (
      <div className="intro">
        <div className="glass card" style={{ maxWidth: 640 }}>
          <div className="brand-kicker">My 2027 personal life dashboard</div>
          <h1 className="hero-title" style={{ marginTop: 14 }}>The Year of Becoming</h1>
          <p className="serif" style={{ fontSize: 26, fontStyle: "italic", marginTop: 18 }}>
            God is at the centre. I am building with intention. I am growing into the woman I am called to become.
          </p>
          <p className="muted" style={{ lineHeight: 1.7 }}>
            2027 is not about doing everything perfectly. It is about becoming more intentional, consistent, disciplined and grateful for the life I am building.
          </p>
          <button className="btn" onClick={() => update((draft) => { draft.seenIntro = true; })}>
            Open my year
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div style={{ position: "relative", zIndex: 2, paddingBottom: 6 }}>
          <div className="brand-kicker">Private command centre</div>
          <div className="brand-title">The Year of Becoming</div>
          <div className="muted" style={{ fontSize: 13 }}>My 2027 dashboard</div>
        </div>
        <div style={{ overflow: "auto", flex: 1, minHeight: 0 }}>
          <NavLinks />
        </div>
        <div style={{ display: "grid", placeItems: "center", marginTop: 8 }}>
          <Ring value={progress} label="This year" size={84} />
        </div>
      </aside>
      <div className="main">
        <div className="topbar">
          <div className="muted" style={{ fontSize: 13 }}>{savedAt ? `Saved at ${savedAt}` : "Your notes stay in this browser"}</div>
          <button className="btn ghost menu-btn" onClick={() => setMenu(true)}>Menu</button>
        </div>
        <div className="page-enter" key={pathname}>{children}</div>
      </div>
      <nav className="glass mobile-nav">
        <Link href="/">Today</Link>
        <Link href="/planner">Planner</Link>
        <Link href="/year">Year</Link>
        <Link href="/vision">Vision</Link>
        <button onClick={() => setMenu(true)}>More</button>
      </nav>
      {menu ? (
        <div className="drawer" onClick={() => setMenu(false)}>
          <div className="glass drawer-panel" onClick={(event) => event.stopPropagation()}>
            <div className="brand-title">The Year of Becoming</div>
            <NavLinks onNavigate={() => setMenu(false)} />
          </div>
        </div>
      ) : null}
    </div>
  );
}
