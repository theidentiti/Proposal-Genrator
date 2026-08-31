"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutGrid, FileText, LayoutTemplate, ChevronsLeft, ChevronsRight, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LogoMark } from "@/components/logo-mark";
import { signOutAction } from "@/app/(auth)/actions";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutGrid, exact: true },
  { href: "/dashboard/proposals", label: "Proposals", icon: FileText, exact: false },
  { href: "/dashboard/templates", label: "Templates", icon: LayoutTemplate, exact: false },
] as const;

const STORAGE_KEY = "dashboard-sidebar-collapsed";

export function DashboardSidebar({ userEmail }: { userEmail: string }) {
  const pathname = usePathname();
  // Defaults expanded on first paint (SSR has no localStorage), then syncs
  // to the stored preference right after mount -- a one-frame flash from
  // expanded to collapsed is a fine trade-off against a flash of unstyled
  // width on every navigation.
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    setCollapsed(localStorage.getItem(STORAGE_KEY) === "1");
  }, []);

  function toggle() {
    setCollapsed((prev) => {
      const next = !prev;
      localStorage.setItem(STORAGE_KEY, next ? "1" : "0");
      return next;
    });
  }

  return (
    <aside
      className={cn(
        "flex shrink-0 flex-col border-r border-border bg-secondary py-5 transition-[width] duration-200",
        collapsed ? "w-16 px-2" : "w-64 px-4",
      )}
    >
      <Link
        href="/dashboard"
        title="Proposal Generator"
        className={cn(
          "mb-8 flex items-center gap-2 text-sm font-semibold tracking-tight",
          collapsed ? "justify-center px-0" : "px-2",
        )}
      >
        <LogoMark className="h-7 w-7 shrink-0" />
        {!collapsed && "Proposal Generator"}
      </Link>

      <nav className="flex-1 space-y-1">
        {NAV_ITEMS.map(({ href, label, icon: Icon, exact }) => {
          const active = exact ? pathname === href : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              title={collapsed ? label : undefined}
              className={cn(
                "flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium transition-colors",
                collapsed && "justify-center px-0",
                active
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:bg-background hover:text-foreground",
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              {!collapsed && label}
            </Link>
          );
        })}
      </nav>

      <button
        type="button"
        onClick={toggle}
        aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        className={cn(
          "mb-3 flex items-center justify-center gap-2 rounded-lg border border-border px-2.5 py-2 text-xs font-medium text-muted-foreground transition-colors hover:bg-background hover:text-foreground",
        )}
      >
        {collapsed ? (
          <ChevronsRight className="h-4 w-4 shrink-0" />
        ) : (
          <>
            <ChevronsLeft className="h-4 w-4 shrink-0" />
            Collapse
          </>
        )}
      </button>

      <div
        className={cn(
          "flex items-center gap-2 rounded-lg border border-border bg-background px-2.5 py-2",
          collapsed ? "flex-col" : "justify-between",
        )}
      >
        {!collapsed && (
          <div className="min-w-0">
            <p className="truncate text-xs font-medium">{userEmail}</p>
          </div>
        )}
        <form action={signOutAction}>
          <Button
            type="submit"
            variant="ghost"
            size={collapsed ? "icon-sm" : "sm"}
            title="Sign out"
            aria-label="Sign out"
          >
            {collapsed ? <LogOut className="h-4 w-4" /> : "Sign out"}
          </Button>
        </form>
      </div>
    </aside>
  );
}
