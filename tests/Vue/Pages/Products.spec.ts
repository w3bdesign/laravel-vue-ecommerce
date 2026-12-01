import "@testing-library/jest-dom/vitest";
import { fireEvent, render, screen } from "@testing-library/vue";
import { createPinia } from "pinia";
import useSWRV from "swrv";

import ProductsPage from "../../../resources/js/pages/Products.vue";
import type { Category, Product } from "../../../resources/js/types/api";
import { categories, products } from "../Products/fixtures";
import { RouterLink, swrvResponse } from "../helpers";

const router = vi.hoisted(() => ({
    query: {} as Record<string, string>,
    replace: vi.fn(),
}));

vi.mock("swrv", () => ({ default: vi.fn() }));

vi.mock("vue-router", () => ({
    useRoute: () => ({ query: router.query }),
    useRouter: () => ({ replace: router.replace }),
}));

beforeEach(() => {
    router.query = {};
    router.replace.mockReset();
});

const renderPage = (cats: Category[] | null = categories) => {
    vi.mocked(useSWRV<Category[], Error>).mockReturnValueOnce(
        swrvResponse(cats ?? undefined),
    );
    vi.mocked(useSWRV<Product[], Error>).mockReturnValue(
        swrvResponse(products),
    );
    return render(ProductsPage, {
        global: {
            plugins: [createPinia()],
            components: { "router-link": RouterLink },
        },
    });
};

const headings = () =>
    screen
        .getAllByRole("heading", { level: 2 })
        .map((heading) => heading.textContent?.trim());

test("shows every laptop in featured order by default", () => {
    renderPage();

    expect(
        screen.getByRole("heading", { level: 1, name: "All laptops" }),
    ).toBeInTheDocument();
    expect(screen.getByText(/Every model on one shelf/)).toBeInTheDocument();
    expect(screen.getByRole("combobox")).toHaveValue("featured");
    expect(screen.getByRole("link", { name: "All" })).toBeInTheDocument();
    expect(headings()).toEqual([
        "Aurora Air 13",
        "Pebble Chromebook 14",
        "Kestrel Pro 14",
    ]);
});

test("titles the page after the active aisle and applies the sort from the URL", () => {
    router.query = { category: "everyday", sort: "price-asc" };

    renderPage();

    expect(
        screen.getByRole("heading", { level: 1, name: "Everyday" }),
    ).toBeInTheDocument();
    expect(screen.getByText("3 laptops in this aisle.")).toBeInTheDocument();
    expect(screen.getByRole("combobox")).toHaveValue("price-asc");
    expect(headings()[0]).toBe("Pebble Chromebook 14");
    const key = vi.mocked(useSWRV).mock.lastCall?.[0];
    expect(typeof key === "function" ? key() : key).toBe(
        "/api/products?category=everyday",
    );
});

test("falls back to the generic title before aisles load", () => {
    router.query = { category: "everyday" };

    renderPage(null);

    expect(
        screen.getByRole("heading", { level: 1, name: "All laptops" }),
    ).toBeInTheDocument();
});

test("changing the sort updates the URL and keeps other params", async () => {
    router.query = { category: "everyday" };
    renderPage();

    await fireEvent.update(screen.getByRole("combobox"), "price-desc");

    expect(router.replace).toHaveBeenLastCalledWith({
        query: { category: "everyday", sort: "price-desc" },
    });
});

test("choosing featured removes the sort param", async () => {
    router.query = { sort: "name" };
    renderPage();

    await fireEvent.update(screen.getByRole("combobox"), "featured");

    expect(router.replace).toHaveBeenLastCalledWith({
        query: { sort: undefined },
    });
});
