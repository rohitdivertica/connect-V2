import { createRoute, redirect } from "@tanstack/react-router";
import { publicRoute } from "@/features/Routing/publicRoute";

export const signUpRoute = createRoute({
  getParentRoute: () => publicRoute,
  path: "/sign-up",
  beforeLoad: () => {
    throw redirect({ to: "/onboarding" });
  },
});
