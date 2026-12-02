import { useEffect, useState } from "react";
import { Trophy, ExternalLink, RefreshCw, AlertTriangle } from "lucide-react";
import { fetchLeaderboard, LEADERBOARD_SOURCES } from "../services/leaderboard";
import { Card, Button, Select, Skeleton, EmptyState } from "../components/ui";
import type { LeaderboardEntry } from "../types";

export default function Leaderboard() {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");

  const load = async () => { setLoading(true); setEntries(await fetchLeaderboard()); setLoading(false); };
  useEffect(() => { void load(); }, []);

  const filtered = entries.filter((e) => {
    if (filter === "all") return true;
    if (filter === "open") return e.openWeight;
    if (filter === "proprietary") return !e.openWeight;
    return e.modality === filter;
  });

  return (
    <div className="max-w-5xl mx-auto space-y-4">
      <div className="flex items-center gap-3">
        <h1 className="text-2xl font-bold flex items-center gap-2"><Trophy /> AI Leaderboards</h1>
        <Button variant="outline" onClick={() => void load()}><RefreshCw size={14} className="inline" /> Refresh</Button>
        <Select value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="all">All models</option>
          <option value="open">Open-weight</option>
          <option value="proprietary">Proprietary</option>
          <option value="text">Text</option>
        </Select>
      </div>

      <Card className="border-amber-500/40 bg-amber-500/5 text-sm flex gap-2">
        <AlertTriangle size={16} className="shrink-0 mt-0.5" />
        <span>Official benchmark results only — no fabricated rankings. Scores are Elo/aggregates as published by each source. Always verify at the live source.</span>
      </Card>

      <div className="grid sm:grid-cols-3 gap-3">
        {LEADERBOARD_SOURCES.map((s) => (
          <Card key={s.id}>
            <div className="font-semibold text-sm">{s.name}</div>
            <div className="text-xs text-muted mt-1">{s.methodology}</div>
            <div className="text-xs text-muted mt-1">{s.updatedNote}</div>
            <a href={s.url} target="_blank" rel="noreferrer" className="text-xs text-accent inline-flex items-center gap-1 mt-2">Official source <ExternalLink size={12} /></a>
          </Card>
        ))}
      </div>

      {loading ? (
        <div className="space-y-2"><Skeleton /><Skeleton /><Skeleton /></div>
      ) : filtered.length === 0 ? (
        <EmptyState title="No entries" />
      ) : (
        <Card className="p-0 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-start text-muted border-b border-border">
                  <th className="text-start px-4 py-3">Model</th>
                  <th className="text-start px-4 py-3">Provider</th>
                  <th className="text-start px-4 py-3">Score</th>
                  <th className="text-start px-4 py-3">Benchmark</th>
                  <th className="text-start px-4 py-3">Type</th>
                  <th className="text-start px-4 py-3">Updated</th>
                  <th className="text-start px-4 py-3">Source</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((e, i) => (
                  <tr key={`${e.model}-${i}`} className="border-b border-border last:border-0 hover:bg-hover">
                    <td className="px-4 py-3 font-medium">{e.model}</td>
                    <td className="px-4 py-3">{e.provider}</td>
                    <td className="px-4 py-3 font-bold">{e.score}</td>
                    <td className="px-4 py-3">{e.benchmark}</td>
                    <td className="px-4 py-3">{e.openWeight ? "Open" : "Proprietary"}</td>
                    <td className="px-4 py-3">{e.updatedAt}</td>
                    <td className="px-4 py-3">
                      <a href={e.sourceUrl} target="_blank" rel="noreferrer" className="text-accent inline-flex items-center gap-1">{e.source} <ExternalLink size={12} /></a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}
