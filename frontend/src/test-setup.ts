import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach, vi } from "vitest";

// jsdom doesn't implement scrollTo; TanStack Router calls it during navigation.
window.scrollTo = vi.fn();

afterEach(() => {
  cleanup();
});
