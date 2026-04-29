import { createRoute } from "@tanstack/react-router";
import { PublicLayout } from "@/layouts/PublicLayout";
import { rootRoute } from "./rootRoute";

export const publicRoute = createRoute({
  getParentRoute: () => rootRoute,
  id: "_public",
  component: PublicLayout,
});
