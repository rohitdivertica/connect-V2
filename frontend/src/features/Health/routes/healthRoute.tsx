import { createRoute } from "@tanstack/react-router";
import { lazy } from "react";
import { publicRoute } from "@/features/Routing/publicRoute";
import { healthQueryOptions } from "@/features/Health/api/useHealth";

const Health = lazy(() =>
  import("@/features/Health/Health").then((m) => ({ default: m.Health })),
);

export const healthRoute = createRoute({
  getParentRoute: () => publicRoute,
  path: "/health",
  loader: ({ context }) =>
    context.queryClient.prefetchQuery(healthQueryOptions).catch(() => undefined),
  component: () => <Health />,
});
