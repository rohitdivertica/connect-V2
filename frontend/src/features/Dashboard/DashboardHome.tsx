import { useDashboardStats } from "./api/useDashboardStats";
import { DashboardHomeView } from "./DashboardHomeView";

export function DashboardHome() {
  const { data, isLoading } = useDashboardStats();
  return <DashboardHomeView stats={data} isLoading={isLoading} />;
}
