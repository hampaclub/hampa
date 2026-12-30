import { vi } from "vitest";

const router = {
  push: vi.fn(),
  replace: vi.fn(),
  refresh: vi.fn(),
  back: vi.fn(),
  forward: vi.fn(),
  prefetch: vi.fn(),
};

/** What the mocked `next/navigation` returns in component tests. */
export const navigation = {
  pathname: "/fa",
  router,
  reset() {
    this.pathname = "/fa";
    for (const call of Object.values(router)) call.mockReset();
  },
};
