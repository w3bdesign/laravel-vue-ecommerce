import "@testing-library/jest-dom/vitest";
import { fireEvent, render, screen, within } from "@testing-library/vue";
import { createPinia } from "pinia";
import useSWRV from "swrv";

import Index from "../../../resources/js/pages/Index.vue";
import type { Category, Product } from "../../../resources/js/types/api";
import { categories, makeRouter, products } from "../Products/fixtures";
import { swrvResponse } from "../helpers";

vi.mock("swrv", () => ({ default: vi.fn() }));

const renderIndex = async (
    productResponse: ReturnType<typeof swrvResponse<Product[]>>,
    cats: Category[] | null = categories,
) => {
    // Index asks for products first, then categories.
    vi.mocked(useSWRV<Product[], Error>).mockReturnValueOnce(productResponse);
    vi.mocked(useSWRV<Category[], Error>).mockReturnValueOnce(
        swrvResponse(cats ?? undefined),
    );
    const router = makeRouter();
    await router.push("/");
    await router.isReady();
    return render(Index, { global: { plugins: [router, createPinia()] } });
};

const shelf = () => {
    const list = document.getElementById("hero-shelf");
    if (!list) throw new Error("hero shelf not rendered");
    return list;
};

test("features the flagship first, then the rest of the shelf", async () => {
    const reordered = [products[1]!, products[0]!, products[2]!];
    await renderIndex(swrvResponse(reordered));

    const names = within(shelf())
        .getAllByRole("heading", { level: 2 })
        .map((heading) => heading.textContent?.trim());
    expect(names).toEqual([
        "Aurora Air 13",
        "Pebble Chromebook 14",
        "Kestrel Pro 14",
    ]);
    expect(document.title).toBe("Hyllekant · Laptop demo store");
});

test("features the first product when the flagship is missing", async () => {
    await renderIndex(swrvResponse(products.slice(1)));

    const first = within(shelf()).getAllByRole("heading", { level: 2 })[0];
    expect(first).toHaveTextContent("Pebble Chromebook 14");
});

test("links each aisle with a singular or plural laptop count", async () => {
    await renderIndex(swrvResponse(products));

    expect(
        screen.getByRole("heading", { level: 2, name: "Shop by aisle" }),
    ).toBeInTheDocument();
    const aisles = screen
        .getAllByRole("link")
        .filter((link) =>
            link.getAttribute("href")?.startsWith("/products?category="),
        );
    expect(aisles[0]).toHaveAttribute("href", "/products?category=ultrabooks");
    expect(aisles[0]).toHaveTextContent(/Ultrabooks\s*1 laptop$/);
    expect(aisles[1]).toHaveTextContent(/Everyday\s*3 laptops$/);
});

test("compares the range sorted by price", async () => {
    await renderIndex(swrvResponse(products));

    const table = screen.getByRole("table");
    const models = within(table)
        .getAllByRole("rowheader")
        .map((cell) => cell.textContent?.trim());
    expect(models).toEqual([
        "Pebble Chromebook 14",
        "Aurora Air 13",
        "Kestrel Pro 14",
    ]);
});

test("scroll buttons move the shelf by most of its width", async () => {
    await renderIndex(swrvResponse(products));
    const list = shelf();
    Object.defineProperty(list, "clientWidth", { value: 1000 });
    const scrollBy = vi.fn();
    list.scrollBy = scrollBy;

    await fireEvent.click(
        screen.getByRole("button", { name: "Scroll shelf right" }),
    );
    await fireEvent.click(
        screen.getByRole("button", { name: "Scroll shelf left" }),
    );

    expect(scrollBy).toHaveBeenNthCalledWith(1, {
        left: 800,
        behavior: "smooth",
    });
    expect(scrollBy).toHaveBeenNthCalledWith(2, {
        left: -800,
        behavior: "smooth",
    });
});

test("shows a loading state and hides data sections while products load", async () => {
    await renderIndex(swrvResponse<Product[]>(undefined), null);

    expect(document.getElementById("hero-shelf")).toBeNull();
    expect(screen.queryByRole("table")).toBeNull();
    expect(screen.queryByText("Shop by aisle")).toBeNull();
    expect(
        screen.getByRole("heading", { name: "How this demo works" }),
    ).toBeInTheDocument();

    // Scrolling before the shelf exists is a no-op.
    await fireEvent.click(
        screen.getByRole("button", { name: "Scroll shelf right" }),
    );
});

test("shows an error when products fail to load", async () => {
    await renderIndex(swrvResponse<Product[]>(undefined, new Error("boom")));

    expect(screen.getByRole("alert")).toHaveTextContent(
        "Error loading products",
    );
});

test("renders an empty shelf without range table for no products", async () => {
    await renderIndex(swrvResponse<Product[]>([]));

    expect(within(shelf()).queryAllByRole("listitem")).toHaveLength(0);
    expect(screen.queryByRole("table")).toBeNull();
});
