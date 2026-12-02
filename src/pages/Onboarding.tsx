import { useState } from "react";
import { Shield, KeyRound, WifiOff, AlertTriangle } from "lucide-react";
import { useAppStore } from "../stores/appStore";
import { Button, Card } from "../components/ui";

export default function Onboarding({ onDone }: { onDone: () => void }) {
  const { updateSettings } = useAppStore();
  const [step, setStep] = useState(0);
  const steps = [
    { icon: Shield, title: "Privacy first", body: "Omniverse AI runs locally. No telemetry, no analytics, no tracking. Your chats, history, and keys never leave this device unless you explicitly enable an online provider." },
    { icon: KeyRound, title: "Bring your own API keys", body: "Connect OpenAI, Anthropic, Gemini, Ollama (local), or any custom endpoint in Settings. Keys go straight into your OS keychain — never into config files." },
    { icon: WifiOff, title: "Works offline", body: "Translation, notes, and tools work without internet. Ollama gives you fully offline AI chat. Online features are always opt-in and clearly labelled." },
    { icon: AlertTriangle, title: "Honest limitations", body: "Privacy features reduce tracking but cannot guarantee complete anonymity. No app can. Tor, proxy, and VPN use is your responsibility — check local laws." },
  ];
  const S = steps[step];
  return (
    <div className="fixed inset-0 z-50 bg-background grid place-items-center p-4">
      <Card className="max-w-md w-full text-center">
        <S.icon size={40} className="mx-auto text-accent" />
        <h1 className="text-2xl font-bold mt-3">{S.title}</h1>
        <p className="text-muted mt-2 text-sm">{S.body}</p>
        <div className="flex justify-center gap-1 mt-4">
          {steps.map((_, i) => <span key={i} className={`w-2 h-2 rounded-full ${i === step ? "bg-accent" : "bg-border"}`} />)}
        </div>
        <div className="flex gap-2 mt-5">
          {step > 0 && <Button variant="ghost" onClick={() => setStep(step - 1)}>Back</Button>}
          <div className="flex-1" />
          {step < steps.length - 1 ? (
            <Button onClick={() => setStep(step + 1)}>Next</Button>
          ) : (
            <Button onClick={async () => { await updateSettings({ onboardingDone: true }); onDone(); }}>Get started</Button>
          )}
        </div>
      </Card>
    </div>
  );
}
