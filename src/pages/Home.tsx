import { MessageSquare, Languages, Shield, Search, TrendingUp, Trophy, Wrench, ArrowRight } from "lucide-react";
import { useAppStore, type Section } from "../stores/appStore";
import { useChatStore } from "../stores/chatStore";
import { Card } from "../components/ui";

const QUICK: { section: Section; icon: typeof MessageSquare; title: string; desc: string }[] = [
  { section: "chat", icon: MessageSquare, title: "AI Chat", desc: "Chat with any provider — OpenAI, Anthropic, Gemini, Ollama, custom." },
  { section: "translate", icon: Languages, title: "Translation", desc: "Offline-first translation in 20+ languages with dialect modes." },
  { section: "browser", icon: Shield, title: "Secure Browser", desc: "Private browsing with tracker blocking, Tor, and DoH." },
  { section: "search", icon: Search, title: "Private Search", desc: "Google, Bing, DuckDuckGo, Brave, SearXNG and more." },
  { section: "markets", icon: TrendingUp, title: "Markets", desc: "Live gold, FX, crypto and indices with source attribution." },
  { section: "leaderboard", icon: Trophy, title: "AI Leaderboards", desc: "Official LMArena, Hugging Face & HELM benchmark results." },
  { section: "tools", icon: Wrench, title: "Tools & Plugins", desc: "Notes, OCR, converters, password generator and plugins." },
];

export default function Home() {
  const { setSection, settings } = useAppStore();
  const { connections, conversations } = useChatStore();
  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Welcome to Omniverse AI</h1>
        <p className="text-muted mt-1">Your privacy-first AI workspace. Everything runs locally — no telemetry, no tracking.</p>
      </div>

      <div className="grid sm:grid-cols-3 gap-3">
        <Card>
          <div className="text-sm text-muted">AI connections</div>
          <div className="text-2xl font-bold">{connections.length}</div>
        </Card>
        <Card>
          <div className="text-sm text-muted">Conversations</div>
          <div className="text-2xl font-bold">{conversations.length}</div>
        </Card>
        <Card>
          <div className="text-sm text-muted">Mode</div>
          <div className="text-2xl font-bold">{settings.offlineMode ? "Offline" : "Online"}</div>
        </Card>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {QUICK.map(({ section, icon: Icon, title, desc }) => (
          <button key={section} onClick={() => setSection(section)} className="text-start">
            <Card className="h-full hover:border-accent transition-colors group">
              <div className="flex items-center justify-between">
                <Icon size={22} className="text-accent" />
                <ArrowRight size={16} className="text-muted group-hover:text-accent" />
              </div>
              <div className="font-semibold mt-3">{title}</div>
              <div className="text-sm text-muted mt-1">{desc}</div>
            </Card>
          </button>
        ))}
      </div>

      <Card className="border-amber-500/40 bg-amber-500/5">
        <div className="text-sm">
          <strong>Privacy note:</strong> Omniverse AI never sends your data anywhere unless you explicitly enable an online provider.
          Privacy features reduce tracking but cannot guarantee complete anonymity. See <em>Privacy &amp; Security</em> for details.
        </div>
      </Card>
    </div>
  );
}
