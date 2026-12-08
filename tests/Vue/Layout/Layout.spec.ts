import "@testing-library/jest-dom/vitest";
import { fireEvent, render, screen } from "@testing-library/vue";
import { createPinia, setActivePinia } from "pinia";
import useSWRV from "swrv";
import { createMemoryHistory, createRouter } from "vue-router";

import Layout from "../../../resources/js/layout/Layout.vue";
import type { Product } from "../../../resources/js/types/api";
import { swrvResponse } from "../helpers";
import { stubBrowserApis } from "../Header/testRouter";

vi.mock("swrv", () => ({ default: vi.fn() }));

beforeEach(() => {
    setActivePinia(createPinia());
    stubBrowserApis();
    vi.mocked(useSWRV<Product[], Error>).mockReturnValue(
        swrvResponse<Product[]>(undefined),
    );
});

afterEach(() => vi.unstubAllGlobals());

test("wraps the routed page with header, demo notice and footer, and the skip link focuses main", async () => {
    const router = createRouter({
        history: createMemoryHistory(),
        routes: [{ path: "/", component: { template: "<p>Page body</p>" } }],
    });
    await router.push("/");
    await router.isReady();

    render(Layout, { global: { plugins: [router] } });

    expect(screen.getByRole("banner")).toBeInTheDocument();
    expect(screen.getByRole("contentinfo")).toBeInTheDocument();
    expect(
        screen.getByText(/Demo store: fictional laptops/),
    ).toBeInTheDocument();
    expect(screen.getByText("Page body")).toBeInTheDocument();

    const main = screen.getByRole("main");
    expect(main).not.toHaveFocus();
    await fireEvent.click(
        screen.getByRole("link", { name: "Skip to content" }),
    );
    expect(main).toHaveFocus();
});

test("checks the session once on load, and settles even if that fails", async () => {
    const router = createRouter({
        history: createMemoryHistory(),
        routes: [{ path: "/", component: { template: "<p />" } }],
    });
    await router.push("/");
    const { useAuth } = await import("../../../resources/js/store/useAuth");
    const auth = useAuth();
    const ensure = vi
        .spyOn(auth, "ensureLoaded")
        .mockRejectedValue(new Error("offline"));

    render(Layout, { global: { plugins: [router] } });

    expect(ensure).toHaveBeenCalledTimes(1);
    await vi.waitFor(() => expect(auth.ready).toBe(true));
});
