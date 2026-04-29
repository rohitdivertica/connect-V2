import { queryOptions, useQuery } from "@tanstack/react-query";
import { api } from "@/api/client";

export interface HealthResponse {
  status: string;
  service: string;
  environment: string;
}

export const healthQueryOptions = queryOptions({
  queryKey: ["health"],
  queryFn: async ({ signal }) => {
    const { data } = await api.get<HealthResponse>("/healthz", { signal });
    return data;
  },
  staleTime: 30_000,
});

export function useHealth() {
  return useQuery(healthQueryOptions);
}
