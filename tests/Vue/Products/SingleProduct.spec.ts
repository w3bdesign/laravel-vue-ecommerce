import { fireEvent, render, screen } from "@testing-library/vue";
import { createPinia, setActivePinia } from "pinia";
import useSWRV from "swrv";

import SingleProduct from "../../../resources/js/components/Products/SingleProduct.vue";
import { useCart } from "../../../resources/js/store/useCart";
import formatPrice from "../../../resources/js/utils/functions";
import type { Product } from "../../../resources/js/types/api";
import { RouterLink, swrvResponse } from "../helpers";

vi.mock("swrv", () => ({ default: vi.fn() }));

const route = vi.hoisted(() => ({
    params: { slug: "kestrel-pro-14" } as { slug: string | string[] },
}));

vi.mock("vue-router", () => ({
    useRoute: vi.fn(() => route),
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

beforeEach(() => {
    setActivePinia(createPinia());
    route.params = { slug: "kestrel-pro-14" };
});

const renderProduct = () =>
    render(SingleProduct, {
        global: { components: { "router-link": RouterLink } },
    });

const swrvKey = (): unknown => {
    const key = vi.mocked(useSWRV).mock.lastCall?.[0];
    return typeof key === "function" ? key() : key;
};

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
    expect(screen.getByText("Item no. 3")).toBeInTheDocument();
    expect(screen.getByTestId("spec-summary")).toHaveTextContent(
        "32 GB · 14.5 inch OLED",
    );
    expect(screen.getByRole("img", { name: product.name })).toHaveAttribute(
        "src",
        product.imageUrl,
    );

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

test("shows a loading state until the product arrives", () => {
    vi.mocked(useSWRV<Product, Error>).mockReturnValue(
        swrvResponse<Product>(undefined),
    );

    renderProduct();

    expect(screen.queryByRole("heading")).toBeNull();
    expect(screen.queryByRole("alert")).toBeNull();
    expect(swrvKey()).toBe("/api/product/kestrel-pro-14");
});

test("uses the first slug segment when the route param is repeated", () => {
    route.params = { slug: ["kestrel-pro-14", "extra"] };
    vi.mocked(useSWRV<Product, Error>).mockReturnValue(
        swrvResponse<Product>(undefined),
    );

    renderProduct();

    expect(swrvKey()).toBe("/api/product/kestrel-pro-14");
});

test("names the page after the product and links to checkout once in the cart", async () => {
    vi.mocked(useSWRV<Product, Error>).mockReturnValue(swrvResponse(product));
    useCart().addToCart({ item: product });

    renderProduct();

    expect(document.title).toBe(`${product.name} · Hyllekant`);
    expect(screen.getByText("1")).toBeInTheDocument();
    expect(screen.getByText(/in your cart/)).toBeInTheDocument();
    expect(
        screen.getByRole("link", { name: "Go to checkout" }),
    ).toBeInTheDocument();
});

test("skips the aisle crumb and data sheet when the product has neither", () => {
    vi.mocked(useSWRV<Product, Error>).mockReturnValue(
        swrvResponse<Product>({ ...product, specs: {}, categories: [] }),
    );

    renderProduct();

    expect(screen.queryByRole("link", { name: "Creator" })).toBeNull();
    expect(screen.queryByText("Product data sheet")).toBeNull();
    expect(screen.queryByTestId("spec-summary")).toBeNull();
    expect(screen.getByText("About this laptop")).toBeInTheDocument();
    expect(screen.queryByText(/in your cart/)).toBeNull();
});
