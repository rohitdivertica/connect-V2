import { createRoute, redirect } from "@tanstack/react-router";
import { publicRoute } from "@/features/Routing/publicRoute";

type ClerkWindow = Window & {
  Clerk?: { user?: unknown };
};

export const indexRoute = createRoute({
  getParentRoute: () => publicRoute,
  path: "/",
  beforeLoad: () => {
    const isAuthed = Boolean((window as ClerkWindow).Clerk?.user);
    throw redirect({ to: isAuthed ? "/dashboard" : "/sign-in" });
  },
});
