import type { HealthResponse } from "./api/useHealth";
import { BaseLayout } from "@/layouts/BaseLayout";
import { HealthCard } from "./HealthCard";

interface HealthViewProps {
  data: HealthResponse | undefined;
  isLoading: boolean;
  error: Error | null;
}

export function HealthView({ data, isLoading, error }: HealthViewProps) {
  return (
    <BaseLayout
      header={
        <h1 className="text-xl font-semibold tracking-tight">Health</h1>
      }
    >
      <HealthCard data={data} isLoading={isLoading} error={error} />
    </BaseLayout>
  );
}
