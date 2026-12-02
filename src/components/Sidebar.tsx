import {
  Home, MessageSquare, Languages, Shield, Users, Search, TrendingUp,
  Trophy, Wrench, Settings, Lock, Menu, X,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import { useAppStore, type Section } from "../stores/appStore";
import { cn } from "../lib/utils";

const ITEMS: { id: Section; icon: typeof Home; key: string }[] = [
  { id: "home", icon: Home, key: "nav.home" },
  { id: "chat", icon: MessageSquare, key: "nav.chat" },
  { id: "translate", icon: Languages, key: "nav.translate" },
  { id: "browser", icon: Shield, key: "nav.browser" },
  { id: "profiles", icon: Users, key: "nav.profiles" },
  { id: "search", icon: Search, key: "nav.search" },
  { id: "markets", icon: TrendingUp, key: "nav.markets" },
  { id: "leaderboard", icon: Trophy, key: "nav.leaderboard" },
  { id: "tools", icon: Wrench, key: "nav.tools" },
  { id: "settings", icon: Settings, key: "nav.settings" },
  { id: "privacy", icon: Lock, key: "nav.privacy" },
];

export default function Sidebar() {
  const { t } = useTranslation();
  const { section, setSection, sidebarOpen, setSidebarOpen } = useAppStore();
  return (
    <>
      <button
        className="lg:hidden fixed top-3 start-3 z-50 p-2 rounded-lg bg-surface border border-border"
        onClick={() => setSidebarOpen(!sidebarOpen)}
        aria-label="Toggle menu"
      >
        {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
      </button>
      <aside
        className={cn(
          "fixed lg:static z-40 h-full w-64 shrink-0 bg-surface border-e border-border flex flex-col transition-transform",
          sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0",
          "rtl:-translate-x-full rtl:translate-x-0"
        )}
        style={{ transform: sidebarOpen ? undefined : undefined }}
      >
        <div className="p-4 border-b border-border">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 grid place-items-center text-white font-bold">Ω</div>
            <div>
              <div className="font-bold leading-tight">Omniverse AI</div>
              <div className="text-xs text-muted">{t("app.tagline")}</div>
            </div>
          </div>
        </div>
        <nav className="flex-1 overflow-y-auto p-2 space-y-1">
          {ITEMS.map(({ id, icon: Icon, key }) => (
            <button
              key={id}
              onClick={() => { setSection(id); setSidebarOpen(false); }}
              className={cn(
                "w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-start transition-colors",
                section === id ? "bg-accent text-white" : "hover:bg-hover text-primary"
              )}
            >
              <Icon size={18} />
              <span>{t(key)}</span>
            </button>
          ))}
        </nav>
        <div className="p-3 border-t border-border text-xs text-muted">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            Zero telemetry · Local-first
          </div>
        </div>
      </aside>
    </>
  );
}
