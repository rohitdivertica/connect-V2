import { createRoute } from "@tanstack/react-router";
import { AuthedLayout } from "@/layouts/AuthedLayout";
import { rootRoute } from "./rootRoute";

export const authedRoute = createRoute({
  getParentRoute: () => rootRoute,
  id: "_authed",
  component: AuthedLayout,
});
