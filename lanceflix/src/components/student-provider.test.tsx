import { act, renderHook } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";
import { StudentProvider, useStudent } from "./student-provider";
import { defaultEntries, resolveCatalog } from "@/lib/catalog-management";

vi.mock("@/integrations/supabase/client", () => ({
  supabase: { auth: {
    getUser: vi.fn().mockResolvedValue({ data: { user: null } }),
    onAuthStateChange: vi.fn(() => ({ data: { subscription: { unsubscribe: vi.fn() } } })),
  } },
}));
vi.mock("@/lib/payments.functions", () => ({ readAccessPlan: vi.fn() }));
vi.mock("@/lib/playback.functions", () => ({ listAvailableVideos: vi.fn().mockResolvedValue([]) }));

describe("Student context", () => {
  it("shares account state with consumers inside the root provider", async () => {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    client.setQueryData(["public-catalog"], { ...resolveCatalog(defaultEntries), prices: { sandbox: 4700, live: 4700 } });
    const wrapper = ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={client}><StudentProvider>{children}</StudentProvider></QueryClientProvider>
    );
    const { result } = renderHook(() => useStudent(), { wrapper });
    await act(async () => { await Promise.resolve(); });
    expect(result.current.accountOpen).toBe(false);
    act(() => result.current.setAccountOpen(true));
    expect(result.current.accountOpen).toBe(true);
  });
  it("still rejects consumers mounted outside the provider", () => {
    expect(() => renderHook(() => useStudent())).toThrow("StudentProvider is required");
  });
});