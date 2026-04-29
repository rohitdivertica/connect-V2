import type { CSSProperties } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { cn } from "@/utils/cn";
import type { DashboardStats } from "./api/useDashboardStats";

interface Props {
  stats: DashboardStats | undefined;
  isLoading: boolean;
}

const OUTCOME_COLORS: Record<string, string> = {
  human: "#34A853",
  dnc: "#9ca3af",
  medium: "#f59e0b",
  low: "#f97316",
  high: "#ef4444",
};

const OUTCOME_LABELS: Record<string, string> = {
  human: "Human",
  dnc: "Dnc",
  medium: "Medium",
  low: "Low",
  high: "High",
};

interface StatCardProps {
  label: string;
  value: string;
  change: number;
  sub: string;
  desc: string;
}

function StatCard({ label, value, change, sub, desc }: StatCardProps) {
  const positive = change >= 0;
  return (
    <div className="rounded-xl border border-border bg-white p-5 flex flex-col gap-1.5">
      <div className="flex items-center justify-between">
        <p className="text-xs text-muted-foreground">{label}</p>
        <span
          className={cn(
            "flex items-center gap-0.5 text-xs font-medium",
            positive ? "text-emerald-600" : "text-red-500",
          )}
        >
          <svg
            width="11"
            height="11"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={positive ? "" : "rotate-180"}
          >
            <polyline points="18 15 12 9 6 15" />
          </svg>
          {positive ? "+" : ""}{change}%
        </span>
      </div>
      <p className="text-2xl font-bold text-foreground">{value}</p>
      <p className="text-xs text-muted-foreground">{sub}</p>
      <p className="text-xs font-medium text-foreground mt-1">{desc}</p>
    </div>
  );
}

export function DashboardHomeView({ stats, isLoading }: Props) {
  if (isLoading || !stats) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-5 w-5 animate-spin rounded-full border-2 border-border border-t-[#34A853]" />
      </div>
    );
  }

  const { verifiedHumans, threatsBlocked, didNotComplete, totalInvites, sessionsByOutcome } = stats;

  return (
    <div className="flex flex-col gap-4 p-4 md:gap-6 md:p-6">
      {/* Hero banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-white to-gray-50 border border-border p-6 md:p-8 flex items-center justify-between min-h-[140px] md:min-h-[160px]">
        <div className="z-10">
          <h2 className="text-lg md:text-2xl font-bold text-foreground mb-2">Get Started with VerifyYou</h2>
          <p className="text-sm text-muted-foreground mb-5 max-w-xs">
            Generate your API keys and run your first verification in the sandbox.
          </p>
          <button className="rounded-lg bg-[#34A853] px-5 py-2 text-sm font-semibold text-white hover:bg-[#2d9248] transition-colors">
            Start Integration
          </button>
        </div>
        {/* Decorative heads pattern — scattered, absolute positioned */}
        <div className="pointer-events-none select-none absolute inset-0 overflow-hidden">
          {SCATTERED_HEADS.map((h, i) => (
            <HeadIcon
              key={i}
              size={h.size}
              style={{ position: "absolute", left: h.x, top: h.y, opacity: h.opacity, color: h.gray ? "#d1d5db" : "#34A853" }}
            />
          ))}
        </div>
      </div>

      {/* Overview */}
      <div>
        <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
          <div>
            <p className="text-sm font-semibold text-foreground">Overview</p>
            <p className="text-xs text-muted-foreground">Your HumanCheck activity at a glance.</p>
          </div>
          <div className="flex items-center gap-2">
            <button className="flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-foreground hover:bg-gray-50 transition-colors">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>
              </svg>
              {stats.period}
              <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M6 9l6 6 6-6"/>
              </svg>
            </button>
            <span className="hidden sm:inline text-xs text-muted-foreground">Updated 3 min ago</span>
            <button className="text-muted-foreground hover:text-foreground transition-colors">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/>
              </svg>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:gap-4 xl:grid-cols-4">
          <StatCard
            label="Verified Humans"
            value={`${verifiedHumans.pct}%`}
            change={verifiedHumans.change}
            sub={`${verifiedHumans.sessions} sessions`}
            desc="Successfully passed HumanCheck"
          />
          <StatCard
            label="Threats Blocked"
            value={threatsBlocked.count.toLocaleString()}
            change={threatsBlocked.change}
            sub={`${threatsBlocked.sessionPct}% of sessions`}
            desc="Failed HumanChecks"
          />
          <StatCard
            label="Did Not Complete"
            value={`${didNotComplete.pct}%`}
            change={didNotComplete.change}
            sub={`${didNotComplete.sessions} sessions`}
            desc="Didn't complete HumanCheck"
          />
          <StatCard
            label="Total Invites"
            value={totalInvites.count.toLocaleString()}
            change={totalInvites.change}
            sub="sessions this period"
            desc="All sessions started via verification link tap"
          />
        </div>
      </div>

      {/* Sessions by Outcome chart */}
      <div className="rounded-xl border border-border bg-white p-5">
        <div className="mb-1 flex items-center justify-between">
          <p className="text-sm font-semibold text-foreground">Sessions by Outcome</p>
          <button className="flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-foreground hover:bg-gray-50 transition-colors">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>
            </svg>
            Export CSV
          </button>
        </div>
        <p className="mb-4 text-xs text-muted-foreground">Daily breakdown of verification results across the selected period.</p>
        <ResponsiveContainer width="100%" height={220} className="sm:!h-[260px]">
          <BarChart data={sessionsByOutcome} barSize={28} barCategoryGap="30%">
            <CartesianGrid vertical={false} stroke="#f0f0f0" />
            <XAxis dataKey="date" tick={{ fontSize: 11, fill: "#6b7280" }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 11, fill: "#6b7280" }} axisLine={false} tickLine={false} width={30} />
            <Tooltip
              contentStyle={{ fontSize: 12, borderRadius: 8, border: "1px solid #e5e7eb" }}
              cursor={{ fill: "rgba(0,0,0,0.04)" }}
            />
            <Legend
              iconType="square"
              iconSize={8}
              formatter={(v) => OUTCOME_LABELS[v] ?? v}
              wrapperStyle={{ fontSize: 11, paddingTop: 12 }}
            />
            {(["human", "dnc", "medium", "low", "high"] as const).map((key) => (
              <Bar key={key} dataKey={key} stackId="a" fill={OUTCOME_COLORS[key]} name={key} radius={key === "high" ? [4, 4, 0, 0] : undefined} />
            ))}
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

interface HeadIconProps {
  size?: number;
  style?: CSSProperties;
}

function HeadIcon({ size = 20, style }: HeadIconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="currentColor" style={style}>
      <circle cx="16" cy="11" r="7" />
      <path d="M4 28c0-6.627 5.373-12 12-12s12 5.373 12 12" />
    </svg>
  );
}

const SCATTERED_HEADS: { x: string; y: string; size: number; opacity: number; gray?: boolean }[] = [
  // left cluster — starts around 38%
  { x: "38%", y: "8%",  size: 22, opacity: 0.9 },
  { x: "40%", y: "42%", size: 20, opacity: 0.6 },
  { x: "41%", y: "75%", size: 18, opacity: 0.45 },
  { x: "44%", y: "25%", size: 20, opacity: 0.75 },
  { x: "44%", y: "60%", size: 22, opacity: 0.7 },
  { x: "47%", y: "88%", size: 18, opacity: 0.35 },
  // second column
  { x: "50%", y: "5%",  size: 20, opacity: 0.55 },
  { x: "50%", y: "38%", size: 22, opacity: 0.85 },
  { x: "51%", y: "70%", size: 18, opacity: 0.5 },
  { x: "54%", y: "20%", size: 18, opacity: 0.4 },
  { x: "54%", y: "55%", size: 20, opacity: 0.65 },
  { x: "55%", y: "85%", size: 22, opacity: 0.9 },
  // third column
  { x: "58%", y: "10%", size: 22, opacity: 0.7 },
  { x: "59%", y: "45%", size: 18, opacity: 0.45 },
  { x: "60%", y: "72%", size: 20, opacity: 0.8 },
  { x: "62%", y: "28%", size: 20, opacity: 0.55 },
  { x: "63%", y: "88%", size: 18, opacity: 0.35 },
  // fourth column — first gray
  { x: "65%", y: "15%", size: 22, opacity: 0.9 },
  { x: "66%", y: "52%", size: 20, opacity: 0.6 },
  { x: "67%", y: "78%", size: 22, opacity: 0.9, gray: true },
  { x: "68%", y: "35%", size: 18, opacity: 0.5 },
  // fifth column
  { x: "71%", y: "5%",  size: 20, opacity: 0.65 },
  { x: "71%", y: "62%", size: 18, opacity: 0.4 },
  { x: "72%", y: "25%", size: 22, opacity: 0.85 },
  { x: "73%", y: "45%", size: 20, opacity: 0.7 },
  { x: "74%", y: "85%", size: 18, opacity: 0.5 },
  // sixth column
  { x: "77%", y: "15%", size: 22, opacity: 0.9 },
  { x: "77%", y: "55%", size: 20, opacity: 0.55 },
  { x: "78%", y: "35%", size: 18, opacity: 0.4 },
  { x: "79%", y: "72%", size: 22, opacity: 0.75 },
  // seventh column — second gray
  { x: "82%", y: "8%",  size: 20, opacity: 0.5 },
  { x: "82%", y: "42%", size: 22, opacity: 0.8, gray: true },
  { x: "83%", y: "65%", size: 18, opacity: 0.45 },
  { x: "84%", y: "88%", size: 20, opacity: 0.35 },
  { x: "85%", y: "25%", size: 20, opacity: 0.7 },
  // eighth column
  { x: "87%", y: "12%", size: 22, opacity: 0.6 },
  { x: "87%", y: "52%", size: 18, opacity: 0.9 },
  { x: "88%", y: "75%", size: 20, opacity: 0.55 },
  { x: "89%", y: "35%", size: 20, opacity: 0.45 },
  // ninth column
  { x: "91%", y: "5%",  size: 18, opacity: 0.65 },
  { x: "91%", y: "45%", size: 22, opacity: 0.85 },
  { x: "92%", y: "22%", size: 20, opacity: 0.5 },
  { x: "92%", y: "68%", size: 18, opacity: 0.4 },
  { x: "93%", y: "85%", size: 22, opacity: 0.75 },
  // tenth column — edge
  { x: "95%", y: "15%", size: 20, opacity: 0.9 },
  { x: "95%", y: "55%", size: 18, opacity: 0.6 },
  { x: "96%", y: "35%", size: 22, opacity: 0.45 },
  { x: "97%", y: "72%", size: 20, opacity: 0.8 },
  { x: "98%", y: "8%",  size: 18, opacity: 0.55 },
];
