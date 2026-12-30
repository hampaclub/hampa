import { cleanup } from "@testing-library/react";
import { afterEach, beforeEach, vi } from "vitest";
import { navigation } from "./navigation";

// There is no Next.js router in jsdom. Tests set `navigation.pathname` and read the calls.
vi.mock("next/navigation", async (importOriginal) => ({
  ...(await importOriginal<typeof import("next/navigation")>()),
  usePathname: () => navigation.pathname,
  useRouter: () => navigation.router,
  useParams: () => ({}),
  useSearchParams: () => new URLSearchParams(),
}));

beforeEach(() => {
  navigation.reset();
  localStorage.clear();
  document.documentElement.className = "";
  // jsdom has no matchMedia. Light by default.
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: false,
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
  }));
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});
