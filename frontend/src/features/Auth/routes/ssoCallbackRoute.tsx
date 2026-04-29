import { createRoute } from "@tanstack/react-router";
import { lazy } from "react";
import { publicRoute } from "@/features/Routing/publicRoute";

const SSOCallback = lazy(() =>
  import("@/features/Auth/SSOCallback").then((m) => ({ default: m.SSOCallback })),
);

export const ssoCallbackRoute = createRoute({
  getParentRoute: () => publicRoute,
  path: "/sso-callback",
  component: () => <SSOCallback />,
});
