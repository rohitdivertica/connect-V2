import { describe, expect, it, beforeEach, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { AxiosError, type AxiosResponse } from "axios";
import {
  createMemoryHistory,
  createRouter,
  RouterProvider,
} from "@tanstack/react-router";
import { rootRoute } from "@/features/Routing/rootRoute";
import { publicRoute } from "@/features/Routing/publicRoute";
import { indexRoute } from "./indexRoute";
import { ErrorScreen } from "@/features/Errors/ErrorScreen";
import { api } from "@/api/client";

function makeTestRouter(queryClient: QueryClient) {
  const routeTree = rootRoute.addChildren([
    publicRoute.addChildren([indexRoute]),
  ]);
  return createRouter({
    routeTree,
    context: { queryClient },
    defaultErrorComponent: ErrorScreen,
    history: createMemoryHistory({ initialEntries: ["/"] }),
  });
}

function renderWithProviders() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  const router = makeTestRouter(queryClient);
  return render(
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  );
}

function mockApiGet(data: unknown) {
  return vi
    .spyOn(api, "get")
    .mockResolvedValue({ data, status: 200, statusText: "OK", headers: {}, config: {} } as AxiosResponse);
}

describe("indexRoute", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("renders the project name", async () => {
    mockApiGet({ status: "ok", service: "connect", environment: "test" });
    renderWithProviders();
    expect(
      await screen.findByRole("heading", { name: /connect/i }),
    ).toBeInTheDocument();
  });

  it("renders backend health", async () => {
    mockApiGet({ status: "ok", service: "connect", environment: "test" });
    renderWithProviders();
    await waitFor(() => {
      expect(screen.getByText(/\bok\b/)).toBeInTheDocument();
    });
    expect(screen.getByText(/connect/)).toBeInTheDocument();
  });

  it("surfaces HTTP errors via ErrorScreen", async () => {
    vi.spyOn(api, "get").mockRejectedValue(
      new AxiosError(
        "Request failed with status code 500",
        "ERR_BAD_RESPONSE",
        undefined,
        undefined,
        {
          status: 500,
          statusText: "Internal Server Error",
          data: { detail: "nope" },
          headers: {},
          config: {},
        } as AxiosResponse,
      ),
    );
    renderWithProviders();
    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent(/Something went wrong/);
    expect(alert).toHaveTextContent(/nope/);
  });
});
