import { createRoute } from "@tanstack/react-router";
import { lazy } from "react";
import { publicRoute } from "@/features/Routing/publicRoute";

const Onboarding = lazy(() =>
  import("@/features/Auth/Onboarding").then((m) => ({ default: m.Onboarding })),
);

export const onboardingRoute = createRoute({
  getParentRoute: () => publicRoute,
  path: "/onboarding",
  component: () => <Onboarding />,
});
