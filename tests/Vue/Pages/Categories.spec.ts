import "@testing-library/jest-dom/vitest";
import { render, screen } from "@testing-library/vue";
import { createPinia } from "pinia";
import useSWRV from "swrv";

import Categories from "../../../resources/js/pages/Categories.vue";
import type { Category, Product } from "../../../resources/js/types/api";
import { categories, makeRouter, products } from "../Products/fixtures";
import { swrvResponse } from "../helpers";

vi.mock("swrv", () => ({ default: vi.fn() }));

const renderPage = async () => {
    const router = makeRouter();
    await router.push("/");
    await router.isReady();
    return render(Categories, {
        global: { plugins: [router, createPinia()] },
    });
};

test("shows a section per aisle with its link and shelf", async () => {
    vi.mocked(useSWRV<Category[], Error>).mockReturnValueOnce(
        swrvResponse(categories),
    );
    vi.mocked(useSWRV<Product[], Error>).mockReturnValue(
        swrvResponse(products),
    );

    await renderPage();

    expect(
        screen.getByRole("heading", { level: 1, name: "Aisles" }),
    ).toBeInTheDocument();
    for (const category of categories) {
        expect(
            screen.getByRole("heading", { level: 2, name: category.name }),
        ).toBeInTheDocument();
        expect(
            screen.getByRole("link", {
                name: `Open the ${category.name} aisle`,
            }),
        ).toHaveAttribute("href", `/products?category=${category.slug}`);
    }
    expect(
        screen.getAllByRole("heading", { level: 3, name: "Aurora Air 13" }),
    ).toHaveLength(categories.length);
    expect(document.title).toBe("Aisles · Hyllekant");
});

test("shows a loading state while aisles load", async () => {
    vi.mocked(useSWRV<Category[], Error>).mockReturnValueOnce(
        swrvResponse<Category[]>(undefined),
    );

    await renderPage();

    expect(screen.queryByRole("heading", { level: 2 })).toBeNull();
    expect(screen.queryByRole("alert")).toBeNull();
});

test("shows an error when aisles fail to load", async () => {
    vi.mocked(useSWRV<Category[], Error>).mockReturnValueOnce(
        swrvResponse<Category[]>(undefined, new Error("boom")),
    );

    await renderPage();

    expect(screen.getByRole("alert")).toHaveTextContent("Error loading aisles");
});
