import { render, screen } from "@testing-library/vue";
import { createPinia } from "pinia";
import useSWRV from "swrv";
import ShowAllProducts from "../../../resources/js/components/Products/ShowAllProducts.vue";
import formatPrice from "../../../resources/js/utils/functions";
import type { Product } from "../../../resources/js/types/api";
import { RouterLink, swrvResponse } from "../helpers";

vi.mock("swrv", () => ({ default: vi.fn() }));

const products: Product[] = [
    {
        id: 1,
        name: "Aurora Air 13",
        price: 12990,
        slug: "aurora-air-13",
        description: "",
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
        description: "",
        imageUrl: "/images/products/pebble-chromebook-14.jpg",
        specs: {},
        categories: [{ id: 2, name: "Everyday", slug: "everyday" }],
    },
];

const renderList = (props: { category?: string; sort?: string } = {}) =>
    render(ShowAllProducts, {
        props,
        global: {
            plugins: [createPinia()],
            components: { "router-link": RouterLink },
        },
    });

test("renders a shelf tag per product with name link, photo, specs and price", () => {
    vi.mocked(useSWRV<Product[], Error>).mockReturnValue(
        swrvResponse(products),
    );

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
    vi.mocked(useSWRV<Product[], Error>).mockReturnValue(
        swrvResponse(products),
    );

    renderList({ sort: "price-asc" });

    const names = screen
        .getAllByRole("heading")
        .map((heading) => heading.textContent?.trim());
    expect(names).toEqual(["Pebble Chromebook 14", "Aurora Air 13"]);
});

test("shows an error with a retry button when loading fails", () => {
    vi.mocked(useSWRV<Product[], Error>).mockReturnValue(
        swrvResponse<Product[]>(undefined, new Error("boom")),
    );

    renderList();

    expect(screen.getByText("Error loading products")).toBeInTheDocument();
    expect(
        screen.getByRole("button", { name: "Try again" }),
    ).toBeInTheDocument();
});

test("shows the empty state for an empty shelf", () => {
    vi.mocked(useSWRV<Product[], Error>).mockReturnValue(
        swrvResponse<Product[]>([]),
    );

    renderList({ category: "gaming" });

    expect(
        screen.getByText("No laptops on this shelf yet."),
    ).toBeInTheDocument();
});
