import { useEffect, useState } from "react";
import { RefreshCw, Star, TrendingUp, TrendingDown, AlertTriangle } from "lucide-react";
import { useMarketStore } from "../stores/marketStore";
import { useAppStore } from "../stores/appStore";
import { convert } from "../services/markets";
import { Card, Button, Input, Select, Skeleton, EmptyState } from "../components/ui";
import { formatNumber, timeAgo } from "../lib/utils";

const CURRENCIES = ["USD", "EUR", "GBP", "JPY", "CHF", "CAD", "AUD", "CNY", "INR", "TRY", "AED", "IRR"];

export default function Markets() {
  const { quotes, loading, error, lastUpdated, favorites, refresh, toggleFavorite } = useMarketStore();
  const { settings, updateSettings } = useAppStore();
  const [amount, setAmount] = useState("100");
  const [from, setFrom] = useState("USD");
  const [to, setTo] = useState("EUR");
  const [fxRates, setFxRates] = useState<Record<string, number>>({});

  useEffect(() => { void refresh(settings.localCurrency); }, []);
  useEffect(() => {
    import("../services/markets").then((m) => m.fetchFxRates("USD").then(setFxRates).catch(() => {}));
  }, []);

  const converted = convert(parseFloat(amount) || 0, from, to, fxRates);

  return (
    <div className="max-w-5xl mx-auto space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-2xl font-bold">Markets</h1>
        <Select value={settings.localCurrency} onChange={(e) => { void updateSettings({ localCurrency: e.target.value }); void refresh(e.target.value); }}>
          {CURRENCIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </Select>
        <Button variant="outline" onClick={() => void refresh(settings.localCurrency)}><RefreshCw size={14} className="inline" /> Refresh</Button>
        <span className="text-xs text-muted">{lastUpdated ? `Updated ${timeAgo(lastUpdated)}` : ""}</span>
      </div>

      <Card className="border-amber-500/40 bg-amber-500/5 text-sm flex gap-2">
        <AlertTriangle size={16} className="shrink-0 mt-0.5" />
        <span>Market data is for information only — <strong>not investment advice</strong>. Prices may be delayed. Sources shown per quote.</span>
      </Card>

      {error && <div className="text-sm text-red-400 bg-red-500/10 border border-red-500/30 rounded-lg px-3 py-2">Failed to load market data: {error}. Check your connection and try again.</div>}

      {loading && quotes.length === 0 ? (
        <div className="space-y-2"><Skeleton /><Skeleton /><Skeleton /></div>
      ) : quotes.length === 0 ? (
        <EmptyState title="No market data" hint="Check your connection — live data needs internet." />
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {quotes.map((q) => (
            <Card key={q.symbol} className="relative">
              <button onClick={() => toggleFavorite(q.symbol)} className="absolute top-3 end-3">
                <Star size={16} className={favorites.includes(q.symbol) ? "text-amber-400 fill-amber-400" : "text-muted"} />
              </button>
              <div className="text-xs text-muted">{q.name}</div>
              <div className="text-2xl font-bold mt-1">{formatNumber(q.price)} <span className="text-sm text-muted">{q.currency}</span></div>
              <div className={`flex items-center gap-1 text-sm mt-1 ${q.change24h >= 0 ? "text-emerald-400" : "text-red-400"}`}>
                {q.change24h >= 0 ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
                {formatNumber(q.change24h)}% (24h)
              </div>
              <div className="text-xs text-muted mt-2">Source: {q.source} · {timeAgo(q.updatedAt)}{q.delayed ? " · delayed" : ""}</div>
            </Card>
          ))}
        </div>
      )}

      <Card>
        <h2 className="font-semibold mb-3">Currency converter</h2>
        <div className="flex flex-wrap gap-2 items-center">
          <Input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} className="w-32" />
          <Select value={from} onChange={(e) => setFrom(e.target.value)}>{CURRENCIES.map((c) => <option key={c}>{c}</option>)}</Select>
          <span>→</span>
          <Select value={to} onChange={(e) => setTo(e.target.value)}>{CURRENCIES.map((c) => <option key={c}>{c}</option>)}</Select>
          <span className="font-bold">{Number.isNaN(converted) ? "—" : formatNumber(converted)}</span>
        </div>
        <p className="text-xs text-muted mt-2">Rates: Frankfurter (ECB reference). Gold: CoinGecko XAU/USD converted at live FX.</p>
      </Card>
    </div>
  );
}
