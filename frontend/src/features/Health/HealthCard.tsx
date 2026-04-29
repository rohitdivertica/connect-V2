import type { HealthResponse } from "./api/useHealth";
import { cn } from "@/utils/cn";

interface HealthCardProps {
  data: HealthResponse | undefined;
  isLoading: boolean;
  error: Error | null;
  className?: string;
}

export function HealthCard({ data, isLoading, error, className }: HealthCardProps) {
  return (
    <section
      className={cn(
        "rounded-xl border border-border bg-card p-6 shadow-sm",
        className,
      )}
      aria-label="Backend health"
    >
      <h2 className="text-lg font-semibold tracking-tight">Backend health</h2>
      <div className="mt-3">
        {isLoading && (
          <p className="text-sm text-muted-foreground">Checking /healthz…</p>
        )}
        {error && (
          <p className="text-sm text-destructive">{error.message}</p>
        )}
        {data && (
          <div className="flex items-center gap-2">
            <span
              className="inline-flex h-2 w-2 rounded-full bg-emerald-500"
              aria-hidden
            />
            <span className="text-sm font-medium">{data.status}</span>
            <span className="text-sm text-muted-foreground">
              · {data.service} · {data.environment}
            </span>
          </div>
        )}
      </div>
    </section>
  );
}
