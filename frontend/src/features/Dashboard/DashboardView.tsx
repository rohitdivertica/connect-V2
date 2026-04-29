import { useOrganizationList } from "@clerk/clerk-react";
import { Link, useRouterState } from "@tanstack/react-router";
import { useState, useEffect, useRef } from "react";
import { cn } from "@/utils/cn";
import type { ReactNode } from "react";

const NAV = [
  {
    group: "Overview",
    items: [{ label: "Dashboard", to: "/dashboard", icon: <GridIcon /> }],
  },
  {
    group: "Verifications",
    items: [
      { label: "Insights", to: "/dashboard/insights", icon: <InsightsIcon /> },
      { label: "Activity Log", to: "/dashboard/activity", icon: <ActivityIcon /> },
    ],
  },
  {
    group: "Developers",
    items: [
      { label: "Integration", to: "/dashboard/integration", icon: <IntegrationIcon /> },
      { label: "Documentation", to: "/dashboard/docs", icon: <DocsIcon /> },
    ],
  },
  {
    group: "Customization",
    items: [{ label: "Branding", to: "/dashboard/branding", icon: <BrandingIcon /> }],
  },
  {
    group: "Organization",
    items: [
      { label: "Team", to: "/dashboard/team", icon: <TeamIcon /> },
      { label: "Billing & Usage", to: "/dashboard/billing", icon: <BillingIcon /> },
      { label: "Settings", to: "/dashboard/settings", icon: <SettingsIcon /> },
    ],
  },
];

interface Props {
  companyName: string;
  companyPlan: string;
  userName: string;
  userEmail: string;
  onSignOut: () => void;
  children?: ReactNode;
}

function OrgSwitcher({ companyName, companyPlan }: { companyName: string; companyPlan: string }) {
  const { userMemberships, setActive, isLoaded } = useOrganizationList({ userMemberships: true });
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    if (open) document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [open]);

  const memberships = userMemberships?.data ?? [];
  const hasMultiple = memberships.length > 1;

  return (
    <div className="relative mx-3 mb-3" ref={ref}>
      <button
        onClick={() => hasMultiple && setOpen((o) => !o)}
        className={cn(
          "flex w-full items-center gap-2 rounded-md border border-border px-2.5 py-1.5 text-xs font-medium text-foreground transition-colors",
          hasMultiple ? "hover:bg-gray-50 cursor-pointer" : "cursor-default",
        )}
      >
        <span className="h-2 w-2 rounded-full bg-[#34A853]" />
        <span className="truncate flex-1 text-left">{companyName || "Live Mode"}</span>
        <span className="text-[10px] text-muted-foreground shrink-0">{companyPlan}</span>
        {hasMultiple && (
          <svg className="ml-auto shrink-0" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M6 9l6 6 6-6" />
          </svg>
        )}
      </button>

      {open && isLoaded && (
        <div className="absolute left-0 right-0 top-full z-50 mt-1 rounded-lg border border-border bg-white py-1 shadow-md">
          {memberships.map((m) => (
            <button
              key={m.organization.id}
              onClick={async () => {
                await setActive?.({ organization: m.organization.id });
                setOpen(false);
              }}
              className="flex w-full items-center gap-2 px-3 py-2 text-xs font-medium text-foreground hover:bg-gray-50 transition-colors"
            >
              <span className={cn("h-2 w-2 rounded-full shrink-0", m.organization.name === companyName ? "bg-[#34A853]" : "bg-transparent border border-border")} />
              <span className="truncate">{m.organization.name}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function SidebarContents({
  companyName,
  companyPlan,
  userName,
  userEmail,
  onSignOut,
  pathname,
  onNavClick,
}: {
  companyName: string;
  companyPlan: string;
  userName: string;
  userEmail: string;
  onSignOut: () => void;
  pathname: string;
  onNavClick?: () => void;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    }
    if (menuOpen) document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [menuOpen]);

  return (
    <>
      {/* Company */}
      <div className="flex items-center gap-2.5 px-4 py-4">
        <div className="flex h-8 w-8 items-center justify-center rounded-md bg-[#34A853] text-sm font-bold text-white">
          {companyName.charAt(0)}
        </div>
        <div className="min-w-0">
          <p className="truncate text-xs font-semibold text-foreground">{companyName}</p>
          <p className="text-[11px] text-muted-foreground">{companyPlan}</p>
        </div>
      </div>

      {/* Org switcher */}
      <OrgSwitcher companyName={companyName} companyPlan={companyPlan} />

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto px-3 pb-3">
        {NAV.map((section) => (
          <div key={section.group} className="mb-4">
            <p className="mb-1 px-2 text-[10px] font-medium uppercase tracking-widest text-muted-foreground">
              {section.group}
            </p>
            {section.items.map((item) => {
              const active = pathname === item.to;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={onNavClick}
                  className={cn(
                    "flex items-center gap-2 rounded-md px-2 py-1.5 text-xs font-medium transition-colors",
                    active
                      ? "bg-green-50 text-[#34A853]"
                      : "text-muted-foreground hover:bg-gray-50 hover:text-foreground",
                  )}
                >
                  <span className={cn("shrink-0", active ? "text-[#34A853]" : "text-muted-foreground")}>
                    {item.icon}
                  </span>
                  {item.label}
                </Link>
              );
            })}
          </div>
        ))}
      </nav>

      {/* Bottom */}
      <div className="border-t border-border px-3 py-3">
        <button className="mb-2 flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-xs font-medium text-muted-foreground hover:bg-gray-50 hover:text-foreground transition-colors">
          <HelpIcon />
          Get Help
        </button>
        <div className="relative" ref={menuRef}>
          <div className="flex items-center gap-2 px-2 py-1">
            <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-orange-400 text-[10px] font-bold text-white">
              {userName.charAt(0)}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[11px] font-medium text-foreground">{userName}</p>
              <p className="truncate text-[10px] text-muted-foreground">{userEmail}</p>
            </div>
            <button
              onClick={() => setMenuOpen((o) => !o)}
              className="shrink-0 text-muted-foreground hover:text-foreground transition-colors"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="5" r="1" /><circle cx="12" cy="12" r="1" /><circle cx="12" cy="19" r="1" />
              </svg>
            </button>
          </div>

          {menuOpen && (
            <div className="absolute bottom-full left-0 right-0 mb-1 rounded-lg border border-border bg-white py-1 shadow-md">
              <button
                onClick={() => { setMenuOpen(false); onSignOut(); }}
                className="flex w-full items-center gap-2 px-3 py-2 text-xs font-medium text-destructive hover:bg-red-50 transition-colors"
              >
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>
                </svg>
                Sign out
              </button>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

export function DashboardView({ companyName, companyPlan, userName, userEmail, onSignOut, children }: Props) {
  const router = useRouterState();
  const pathname = router.location.pathname;
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="flex min-h-dvh bg-white">
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex w-[180px] shrink-0 flex-col border-r border-border bg-white">
        <SidebarContents
          companyName={companyName}
          companyPlan={companyPlan}
          userName={userName}
          userEmail={userEmail}
          onSignOut={onSignOut}
          pathname={pathname}
        />
      </aside>

      {/* Mobile drawer backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/30 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Mobile drawer */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 flex w-[220px] flex-col border-r border-border bg-white transition-transform duration-200 lg:hidden",
          sidebarOpen ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <SidebarContents
          companyName={companyName}
          companyPlan={companyPlan}
          userName={userName}
          userEmail={userEmail}
          onSignOut={onSignOut}
          pathname={pathname}
          onNavClick={() => setSidebarOpen(false)}
        />
      </aside>

      {/* Main */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Mobile top bar */}
        <header className="flex items-center gap-3 border-b border-border px-4 py-3 lg:hidden">
          <button
            onClick={() => setSidebarOpen(true)}
            className="text-muted-foreground hover:text-foreground transition-colors"
            aria-label="Open menu"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/>
            </svg>
          </button>
          <span className="text-sm font-semibold text-foreground">{companyName}</span>
        </header>

        <main className="flex-1 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  );
}

/* ── Icons ────────────────────────────────────────────────────────── */

function GridIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/>
    </svg>
  );
}
function InsightsIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
    </svg>
  );
}
function ActivityIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
    </svg>
  );
}
function IntegrationIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/>
    </svg>
  );
}
function DocsIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/>
    </svg>
  );
}
function BrandingIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="3"/><path d="M12 1v4M12 19v4M4.22 4.22l2.83 2.83M16.95 16.95l2.83 2.83M1 12h4M19 12h4M4.22 19.78l2.83-2.83M16.95 7.05l2.83-2.83"/>
    </svg>
  );
}
function TeamIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>
    </svg>
  );
}
function BillingIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="1" y="4" width="22" height="16" rx="2" ry="2"/><line x1="1" y1="10" x2="23" y2="10"/>
    </svg>
  );
}
function SettingsIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>
    </svg>
  );
}
function HelpIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/>
    </svg>
  );
}
