import { queryOptions, useQuery } from "@tanstack/react-query";
import { api } from "@/api/client";

export interface SessionsByOutcomeDay {
  date: string;
  human: number;
  dnc: number;
  medium: number;
  low: number;
  high: number;
}

export interface DashboardStats {
  period: string;
  verifiedHumans: { pct: number; change: number; sessions: number };
  threatsBlocked: { count: number; change: number; sessionPct: number };
  didNotComplete: { pct: number; change: number; sessions: number };
  totalInvites: { count: number; change: number };
  sessionsByOutcome: SessionsByOutcomeDay[];
}

const DUMMY: DashboardStats = {
  period: "This Week",
  verifiedHumans: { pct: 21.2, change: 2.1, sessions: 497 },
  threatsBlocked: { count: 1604, change: 8.0, sessionPct: 68.3 },
  didNotComplete: { pct: 10.5, change: 1.2, sessions: 246 },
  totalInvites: { count: 2347, change: 12.0 },
  sessionsByOutcome: [
    { date: "Mon 13", human: 140, dnc: 60, medium: 80, low: 120, high: 40 },
    { date: "Tue 14", human: 155, dnc: 70, medium: 90, low: 140, high: 50 },
    { date: "Wed 15", human: 100, dnc: 40, medium: 60, low: 90, high: 30 },
    { date: "Thu 16", human: 80,  dnc: 30, medium: 50, low: 70,  high: 20 },
    { date: "Fri 17", human: 130, dnc: 55, medium: 75, low: 110, high: 45 },
    { date: "Sat 18", human: 90,  dnc: 35, medium: 55, low: 80,  high: 25 },
    { date: "Sun 19", human: 110, dnc: 45, medium: 65, low: 100, high: 35 },
  ],
};

export const dashboardStatsQueryOptions = queryOptions({
  queryKey: ["dashboard", "stats"],
  queryFn: async ({ signal }): Promise<DashboardStats> => {
    try {
      const { data } = await api.get<DashboardStats>("/v1/dashboard/stats", { signal });
      return data;
    } catch {
      return DUMMY;
    }
  },
  staleTime: 60_000,
});

export function useDashboardStats() {
  return useQuery(dashboardStatsQueryOptions);
}
