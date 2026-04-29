import { useHealth } from "./api/useHealth";
import { HealthView } from "./HealthView";

export function Health() {
  const { data, isLoading, error } = useHealth();
  return <HealthView data={data} isLoading={isLoading} error={error as Error | null} />;
}
