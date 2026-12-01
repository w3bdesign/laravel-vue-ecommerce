import { ref } from "vue";
import { fireEvent, render, screen } from "@testing-library/vue";
import useSWRV from "swrv";

import SingleProduct from "../../../resources/js/components/Products/SingleProduct.vue";
import { useCart } from "../../../resources/js/store/useCart";
import formatPrice from "../../../resources/js/utils/functions";

vi.mock("swrv", () => ({ default: vi.fn() }));

vi.mock("@/store/useCart", () => ({ useCart: vi.fn() }));

vi.mock("vue-router", () => ({
    useRoute: vi.fn(() => ({ params: { slug: "kestrel-pro-14" } })),
}));

const RouterLink = { props: ["to"], template: "<a href='#'><slot /></a>" };

const product = {
    id: 3,
    name: "Kestrel Pro 14",
    price: 24990,
    slug: "kestrel-pro-14",
    imageUrl: "/images/products/kestrel-pro-14.jpg",
    description: "A compact workstation.",
    specs: { display: "14.5 inch OLED", memory: "32 GB" },
    categories: [{ id: 2, name: "Creator", slug: "creator" }],
};

test("shows the product, its data sheet, and adds it to the cart", async () => {
    useSWRV.mockReturnValue({ data: ref(product), error: ref(null) });

    const addToCart = vi.fn();
    useCart.mockReturnValue({ addToCart, quantityOf: () => 0 });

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
    useSWRV.mockReturnValue({
        data: ref(undefined),
        error: ref(new Error("404")),
    });
    useCart.mockReturnValue({ addToCart: vi.fn(), quantityOf: () => 0 });

    render(SingleProduct, {
        global: { components: { "router-link": RouterLink } },
    });

    expect(
        screen.getByRole("heading", { name: "This laptop isn't on the shelf" }),
    ).toBeInTheDocument();
});
