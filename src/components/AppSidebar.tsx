import { useEffect, useState } from "react";
import {
  GitBranch,
  Info,
  LayoutDashboard,
  Menu,
  MoonStar,
  PanelLeft,
  PanelLeftClose,
  Sparkles,
  SunMedium,
  Table2,
} from "lucide-react";
import { useLocation } from "react-router-dom";

import { SidebarNavItem } from "./SidebarNavItem";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { useI18n } from "@/lib/i18n";
import { useTheme } from "@/lib/theme";
import { cn } from "@/lib/utils";

function SidebarBody({
  collapsed,
  onToggleCollapse,
}: {
  collapsed: boolean;
  onToggleCollapse?: () => void;
}) {
  const { locale, setLocale, t } = useI18n();
  const { theme, toggleTheme } = useTheme();

  return (
    <>
      <div className="pointer-events-none absolute inset-x-3 top-3 h-24 rounded-2xl bg-primary/10 blur-2xl" />
      <div className="relative flex items-center gap-2 border-b border-border px-4 py-4">
        <Sparkles className="h-6 w-6 shrink-0 text-primary" />
        {!collapsed && <span className="text-lg font-bold tracking-tight text-foreground">{t("app.title")}</span>}
      </div>

      <nav className="relative flex-1 space-y-1 p-3">
        <SidebarNavItem to="/" icon={LayoutDashboard} label={t("nav.dashboard")} collapsed={collapsed} />
        <SidebarNavItem to="/sources" icon={Table2} label={t("nav.sources")} collapsed={collapsed} />
        <SidebarNavItem to="/schema" icon={GitBranch} label={t("nav.schema")} collapsed={collapsed} />
        <SidebarNavItem to="/about" icon={Info} label={t("nav.about")} collapsed={collapsed} />
      </nav>

      <div className="relative space-y-3 border-t border-border px-3 py-3">
        <button
          onClick={toggleTheme}
          className={cn(
            "flex w-full items-center gap-2 rounded-xl border border-border px-3 py-2 text-xs transition-colors",
            "bg-background/70 text-foreground hover:bg-secondary/70"
          )}
          title={theme === "dark" ? t("theme.light") : t("theme.dark")}
        >
          {theme === "dark" ? (
            <SunMedium className="h-4 w-4 text-primary" />
          ) : (
            <MoonStar className="h-4 w-4 text-primary" />
          )}
          {!collapsed && <span>{theme === "dark" ? t("theme.light") : t("theme.dark")}</span>}
        </button>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setLocale("fr")}
            className={`rounded-lg px-2 py-1 text-xs ${locale === "fr" ? "bg-primary/15 text-primary" : "text-muted-foreground hover:text-foreground"}`}
          >
            {t("lang.fr")}
          </button>
          <button
            onClick={() => setLocale("en")}
            className={`rounded-lg px-2 py-1 text-xs ${locale === "en" ? "bg-primary/15 text-primary" : "text-muted-foreground hover:text-foreground"}`}
          >
            {t("lang.en")}
          </button>
        </div>
      </div>

      {onToggleCollapse && (
        <button
          onClick={onToggleCollapse}
          title={collapsed ? t("sidebar.expand") : t("sidebar.collapse")}
          className="relative flex items-center justify-center border-t border-border p-3 text-muted-foreground transition-colors hover:text-foreground"
        >
          {collapsed ? <PanelLeft className="h-5 w-5" /> : <PanelLeftClose className="h-5 w-5" />}
        </button>
      )}
    </>
  );
}

export function AppSidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { t } = useI18n();
  const location = useLocation();

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  return (
    <>
      <div className="fixed inset-x-0 top-0 z-30 flex items-center justify-between border-b border-border bg-background/85 px-4 py-3 backdrop-blur md:hidden">
        <div className="flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-primary" />
          <span className="text-base font-semibold tracking-tight text-foreground">{t("app.title")}</span>
        </div>
        <button
          onClick={() => setMobileOpen(true)}
          className="rounded-lg border border-border bg-card px-3 py-2 text-foreground transition-colors hover:bg-secondary"
          title={t("app.openNavigation")}
        >
          <Menu className="h-4 w-4" />
        </button>
      </div>

      <aside
        className={cn(
          "relative hidden flex-col border-r border-border bg-sidebar transition-all duration-300 md:flex",
          collapsed ? "w-16" : "w-56"
        )}
      >
        <SidebarBody collapsed={collapsed} onToggleCollapse={() => setCollapsed((value) => !value)} />
      </aside>

      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent side="left" className="w-[18rem] border-r border-border bg-sidebar p-0 sm:max-w-none">
          <div className="relative flex h-full flex-col">
            <SidebarBody collapsed={false} />
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}
