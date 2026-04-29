import { createRoute, redirect } from "@tanstack/react-router";
import { lazy } from "react";
import { publicRoute } from "@/features/Routing/publicRoute";

type ClerkWindow = Window & { Clerk?: { user?: unknown } };

const SignIn = lazy(() =>
  import("@/features/Auth/SignIn").then((m) => ({ default: m.SignIn })),
);

export const signInRoute = createRoute({
  getParentRoute: () => publicRoute,
  path: "/sign-in",
  beforeLoad: () => {
    if ((window as ClerkWindow).Clerk?.user) {
      throw redirect({ to: "/dashboard" });
    }
  },
  component: () => <SignIn />,
});
