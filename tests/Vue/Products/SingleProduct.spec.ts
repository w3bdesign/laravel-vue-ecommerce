import { fireEvent, render, screen } from "@testing-library/vue";
import { createPinia, setActivePinia } from "pinia";
import useSWRV from "swrv";

import SingleProduct from "../../../resources/js/components/Products/SingleProduct.vue";
import { useCart } from "../../../resources/js/store/useCart";
import formatPrice from "../../../resources/js/utils/functions";
import type { Product } from "../../../resources/js/types/api";
import { RouterLink, swrvResponse } from "../helpers";

vi.mock("swrv", () => ({ default: vi.fn() }));

vi.mock("vue-router", () => ({
    useRoute: vi.fn(() => ({ params: { slug: "kestrel-pro-14" } })),
}));

const product: Product = {
    id: 3,
    name: "Kestrel Pro 14",
    price: 24990,
    slug: "kestrel-pro-14",
    imageUrl: "/images/products/kestrel-pro-14.jpg",
    description: "A compact workstation.",
    specs: { display: "14.5 inch OLED", memory: "32 GB" },
    categories: [{ id: 2, name: "Creator", slug: "creator" }],
};

beforeEach(() => setActivePinia(createPinia()));

test("shows the product, its data sheet, and adds it to the cart", async () => {
    vi.mocked(useSWRV<Product, Error>).mockReturnValue(swrvResponse(product));

    const addToCart = vi.spyOn(useCart(), "addToCart");

    render(SingleProduct, {
        global: { components: { "router-link": RouterLink } },
    });

    expect(
        screen.getByRole("heading", { level: 1, name: product.name }),
    ).toBeInTheDocument();
    expect(
        screen.getByText(formatPrice(product.price).replace(/\s/g, " ")),
    ).toBeInTheDocument();
    expect(screen.getByText(product.description)).toBeInTheDocument();
    expect(screen.getByText("14.5 inch OLED")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Creator" })).toBeInTheDocument();

    await fireEvent.click(screen.getByRole("button", { name: /add to cart/i }));

    expect(addToCart).toHaveBeenCalledTimes(1);
    expect(addToCart).toHaveBeenCalledWith({ item: product });
});

test("shows a not-found message when the product does not exist", () => {
    vi.mocked(useSWRV<Product, Error>).mockReturnValue(
        swrvResponse<Product>(undefined, new Error("404")),
    );

    render(SingleProduct, {
        global: { components: { "router-link": RouterLink } },
    });

    expect(
        screen.getByRole("heading", { name: "This laptop isn't on the shelf" }),
    ).toBeInTheDocument();
});
