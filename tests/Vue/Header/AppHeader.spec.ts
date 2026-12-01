import "@testing-library/jest-dom/vitest";
import { render, screen, within } from "@testing-library/vue";
import { createPinia, setActivePinia } from "pinia";
import useSWRV from "swrv";

import AppHeader from "../../../resources/js/components/Header/AppHeader.vue";
import { navLinks } from "../../../resources/js/data/navigation";
import type { Product } from "../../../resources/js/types/api";
import { swrvResponse } from "../helpers";
import { makeRouter, stubBrowserApis } from "./testRouter";

vi.mock("swrv", () => ({ default: vi.fn() }));

beforeEach(() => {
    setActivePinia(createPinia());
    stubBrowserApis();
    vi.mocked(useSWRV<Product[], Error>).mockReturnValue(
        swrvResponse<Product[]>(undefined),
    );
});

afterEach(() => vi.unstubAllGlobals());

test("renders the brand, main navigation, search, cart and menu toggle", async () => {
    const router = makeRouter();
    await router.push("/products");
    await router.isReady();

    render(AppHeader, { global: { plugins: [router] } });

    expect(
        screen.getByRole("link", { name: "Hyllekant, home" }),
    ).toHaveAttribute("href", "/");

    const nav = screen.getByRole("navigation", { name: "Main" });
    const links = within(nav).getAllByRole("link");
    expect(links.map((link) => link.textContent?.trim())).toEqual(
        navLinks.map((link) => link.label),
    );
    expect(within(nav).getByRole("link", { name: "All laptops" })).toHaveClass(
        "text-white!",
    );

    expect(
        screen.getByRole("combobox", { name: "Search laptops" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /^Cart:/ })).toHaveAttribute(
        "href",
        "/checkout",
    );
    expect(
        screen.getByRole("button", { name: "Open menu" }),
    ).toBeInTheDocument();
});
