import { createRouter } from "@tanstack/react-router";
import { rootRoute } from "./rootRoute";
import { publicRoute } from "./publicRoute";
import { authedRoute } from "./authedRoute";
import { indexRoute } from "@/features/Home/routes/indexRoute";
import { healthRoute } from "@/features/Health/routes/healthRoute";
import { signInRoute } from "@/features/Auth/routes/signInRoute";
import { signUpRoute } from "@/features/Auth/routes/signUpRoute";
import { onboardingRoute } from "@/features/Auth/routes/onboardingRoute";
import { ssoCallbackRoute } from "@/features/Auth/routes/ssoCallbackRoute";
import { dashboardRoute } from "@/features/Dashboard/routes/dashboardRoute";
import { ErrorScreen } from "@/features/Errors/ErrorScreen";
import { LoadingScreen } from "@/features/Errors/LoadingScreen";
import { NotFoundView } from "@/features/Errors/NotFoundView";
import { queryClient } from "@/api/queryClient";

const routeTree = rootRoute.addChildren([
  publicRoute.addChildren([
    indexRoute,
    healthRoute,
    signInRoute,
    signUpRoute,
    onboardingRoute,
    ssoCallbackRoute,
    dashboardRoute,
  ]),
  authedRoute.addChildren([]),
]);

export const router = createRouter({
  routeTree,
  context: { queryClient },
  defaultErrorComponent: ErrorScreen,
  defaultPendingComponent: LoadingScreen,
  defaultNotFoundComponent: NotFoundView,
  defaultPreload: "intent",
});

export type AppPaths = keyof typeof router.routesByPath;

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}
