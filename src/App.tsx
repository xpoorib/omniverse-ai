import { useEffect, useState } from "react";
import Sidebar from "./components/Sidebar";
import CommandPalette from "./components/CommandPalette";
import Home from "./pages/Home";
import Chat from "./pages/Chat";
import Translate from "./pages/Translate";
import Browser from "./pages/Browser";
import Profiles from "./pages/Profiles";
import Search from "./pages/Search";
import Markets from "./pages/Markets";
import Leaderboard from "./pages/Leaderboard";
import Tools from "./pages/Tools";
import Settings from "./pages/Settings";
import Privacy from "./pages/Privacy";
import Onboarding from "./pages/Onboarding";
import { useAppStore } from "./stores/appStore";
import { useChatStore } from "./stores/chatStore";
import { useProfileStore } from "./stores/profileStore";
import { dbInit } from "./lib/db";
import { initI18n } from "./i18n";

export default function App() {
  const { section, settings, loadSettings, toast } = useAppStore();
  const [ready, setReady] = useState(false);
  const [showOnboarding, setShowOnboarding] = useState(false);

  useEffect(() => {
    (async () => {
      await dbInit();
      await loadSettings();
      await initI18n(useAppStore.getState().settings.language);
      await useChatStore.getState().load();
      await useProfileStore.getState().load();
      if (!useAppStore.getState().settings.onboardingDone) setShowOnboarding(true);
      setReady(true);
    })();
  }, []);

  useEffect(() => {
    void initI18n(settings.language);
  }, [settings.language]);

  if (!ready) {
    return (
      <div className="h-screen grid place-items-center bg-background">
        <div className="text-center">
          <div className="w-12 h-12 mx-auto rounded-2xl bg-gradient-to-br from-violet-500 to-indigo-600 grid place-items-center text-white text-xl font-bold">Ω</div>
          <div className="mt-3 text-muted animate-pulse">Loading Omniverse AI…</div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen flex bg-background text-primary overflow-hidden">
      <Sidebar />
      <main className="flex-1 min-w-0 overflow-y-auto p-4 lg:p-6 pt-14 lg:pt-6">
        {section === "home" && <Home />}
        {section === "chat" && <Chat />}
        {section === "translate" && <Translate />}
        {section === "browser" && <Browser />}
        {section === "profiles" && <Profiles />}
        {section === "search" && <Search />}
        {section === "markets" && <Markets />}
        {section === "leaderboard" && <Leaderboard />}
        {section === "tools" && <Tools />}
        {section === "settings" && <Settings />}
        {section === "privacy" && <Privacy />}
      </main>
      <CommandPalette />
      {showOnboarding && <Onboarding onDone={() => setShowOnboarding(false)} />}
      {toast && (
        <div className="fixed bottom-4 start-1/2 -translate-x-1/2 z-50 bg-surface border border-border rounded-lg px-4 py-2 text-sm shadow-lg">
          {toast}
        </div>
      )}
    </div>
  );
}
