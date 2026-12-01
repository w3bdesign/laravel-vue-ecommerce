<<<<<<< Updated upstream:tests/Vue/Products/ShowallProducts.spec.js
import { ref } from "vue";
import { render, screen } from "@testing-library/vue";
=======
import "@testing-library/jest-dom/vitest";
import { fireEvent, render, screen } from "@testing-library/vue";
>>>>>>> Stashed changes:tests/Vue/Products/ShowallProducts.spec.ts
import { createPinia } from "pinia";
import useSWRV from "swrv";
import ShowAllProducts from "../../../resources/js/components/Products/ShowAllProducts.vue";
import formatPrice from "../../../resources/js/utils/functions";

vi.mock("swrv", () => ({ default: vi.fn() }));

const RouterLink = { props: ["to"], template: "<a href='#'><slot /></a>" };

const products = [
    {
        id: 1,
        name: "Aurora Air 13",
        price: 12990,
        slug: "aurora-air-13",
        imageUrl: "/images/products/aurora-air-13.jpg",
        specs: {
            processor: "8-core",
            memory: "16 GB",
            storage: "512 GB",
            display: "13.3 inch",
        },
        categories: [{ id: 1, name: "Ultrabooks", slug: "ultrabooks" }],
    },
    {
        id: 2,
        name: "Pebble Chromebook 14",
        price: 4990,
        slug: "pebble-chromebook-14",
        imageUrl: "/images/products/pebble-chromebook-14.jpg",
        specs: {},
        categories: [{ id: 2, name: "Everyday", slug: "everyday" }],
    },
];

const renderList = (props = {}) =>
    render(ShowAllProducts, {
        props,
        global: {
            plugins: [createPinia()],
            components: { "router-link": RouterLink },
        },
    });

test("renders a shelf tag per product with name link, photo, specs and price", () => {
    useSWRV.mockReturnValue({ data: ref(products), error: ref(null) });

    const { container } = renderList();

    for (const product of products) {
        const heading = screen.getByRole("heading", { name: product.name });
        expect(heading.querySelector("a")).toBeInTheDocument();
        expect(
            screen.getByText(formatPrice(product.price).replace(/\s/g, " ")),
        ).toBeInTheDocument();
        expect(
            container.querySelector(`img[src="${product.imageUrl}"]`),
        ).toBeInTheDocument();
    }

    expect(screen.getByText("16 GB · 512 GB")).toBeInTheDocument();
    expect(
        screen.getAllByRole("button", { name: /add to cart/i }),
    ).toHaveLength(products.length);
});

test("sorts by price when asked", () => {
    useSWRV.mockReturnValue({ data: ref(products), error: ref(null) });

    renderList({ sort: "price-asc" });

    const names = screen
        .getAllByRole("heading")
        .map((heading) => heading.textContent.trim());
    expect(names).toEqual(["Pebble Chromebook 14", "Aurora Air 13"]);
});

<<<<<<< Updated upstream:tests/Vue/Products/ShowallProducts.spec.js
test("shows an error with a retry button when loading fails", () => {
    useSWRV.mockReturnValue({
        data: ref(undefined),
        error: ref(new Error("boom")),
        mutate: vi.fn(),
    });
=======
test("shows an error with a retry button that refetches", async () => {
    const response = swrvResponse<Product[]>(undefined, new Error("boom"));
    vi.mocked(useSWRV<Product[], Error>).mockReturnValue(response);
>>>>>>> Stashed changes:tests/Vue/Products/ShowallProducts.spec.ts

    renderList();

    expect(screen.getByText("Error loading products")).toBeInTheDocument();
    await fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(response.mutate).toHaveBeenCalledTimes(1);
});

test("shows a loading shelf before data arrives", () => {
    vi.mocked(useSWRV<Product[], Error>).mockReturnValue(
        swrvResponse<Product[]>(undefined),
    );

    renderList();

    expect(screen.queryByRole("heading")).toBeNull();
    expect(screen.queryByRole("alert")).toBeNull();
    expect(screen.queryByText("No laptops on this shelf yet.")).toBeNull();
});

const third: Product = {
    ...products[0]!,
    id: 3,
    name: "Basalt 16",
    price: 8990,
    slug: "basalt-16",
};

test.each([
    ["price-desc", ["Aurora Air 13", "Basalt 16", "Pebble Chromebook 14"]],
    ["name", ["Aurora Air 13", "Basalt 16", "Pebble Chromebook 14"]],
    ["featured", ["Aurora Air 13", "Pebble Chromebook 14", "Basalt 16"]],
    ["unknown", ["Aurora Air 13", "Pebble Chromebook 14", "Basalt 16"]],
])("sort %s orders the shelf", (sort, expected) => {
    vi.mocked(useSWRV<Product[], Error>).mockReturnValue(
        swrvResponse([...products, third]),
    );

    renderList({ sort });

    const names = screen
        .getAllByRole("heading")
        .map((heading) => heading.textContent?.trim());
    expect(names).toEqual(expected);
});

test("requests the given category", () => {
    vi.mocked(useSWRV<Product[], Error>).mockReturnValue(
        swrvResponse(products),
    );

    renderList({ category: "gaming" });

    const key = vi.mocked(useSWRV).mock.lastCall?.[0];
    expect(typeof key === "function" ? key() : key).toBe(
        "/api/products?category=gaming",
    );
});

test("shows the empty state for an empty shelf", () => {
    useSWRV.mockReturnValue({ data: ref([]), error: ref(null) });

    renderList({ category: "gaming" });

    expect(
        screen.getByText("No laptops on this shelf yet."),
    ).toBeInTheDocument();
});
