import { useHealth } from "@/features/Health/api/useHealth";
import { HealthCard } from "@/features/Health/HealthCard";
import { HomeView } from "./HomeView";

export function Home() {
  const { data, isLoading, error } = useHealth();
  return (
    <HomeView
      healthSlot={
        <HealthCard data={data} isLoading={isLoading} error={error as Error | null} />
      }
    />
  );
}
