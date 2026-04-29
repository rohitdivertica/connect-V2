import { createRoute } from "@tanstack/react-router";
import { lazy } from "react";
import { publicRoute } from "@/features/Routing/publicRoute";

const Dashboard = lazy(() =>
  import("@/features/Dashboard/Dashboard").then((m) => ({ default: m.Dashboard })),
);

export const dashboardRoute = createRoute({
  getParentRoute: () => publicRoute,
  path: "/dashboard",
  component: () => <Dashboard />,
});
