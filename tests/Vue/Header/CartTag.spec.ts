import "@testing-library/jest-dom/vitest";
import { render, screen } from "@testing-library/vue";
import { createPinia, setActivePinia } from "pinia";
import { nextTick } from "vue";

import CartTag from "../../../resources/js/components/Header/CartTag.vue";
import { useCart } from "../../../resources/js/store/useCart";
import { formatPrice } from "../../../resources/js/utils/functions";
import type { CartProduct } from "../../../resources/js/types/cart";
import { RouterLink } from "../helpers";

const laptop: CartProduct = {
    id: 1,
    name: "Kestrel Pro 14",
    slug: "kestrel-pro-14",
    price: 10000,
    imageUrl: "/images/products/kestrel-pro-14.jpg",
};

beforeEach(() => setActivePinia(createPinia()));

const renderTag = () =>
    render(CartTag, {
        global: { components: { "router-link": RouterLink } },
    });

const link = () => screen.getByRole("link");
const live = (container: Element) =>
    container.querySelector("[aria-live='polite']");

test("labels an empty cart and announces nothing", () => {
    const { container } = renderTag();

    expect(link()).toHaveAttribute(
        "aria-label",
        `Cart: 0 items, ${formatPrice(0)}`,
    );
    expect(live(container)).toHaveTextContent("");
});

test("uses the singular, and announces additions and removals", async () => {
    const store = useCart();
    const { container } = renderTag();

    store.addToCart({ item: laptop });
    await nextTick();

    const one = `Cart: 1 item, ${formatPrice(10000)}`;
    expect(link()).toHaveAttribute("aria-label", one);
    // Compare raw text: toHaveTextContent collapses the narrow no-break space
    // that nb-NO uses as a thousands separator, but not in the expected value.
    expect(live(container)?.textContent).toBe(`Added to cart. ${one}`);
    expect(screen.getByText("1")).toBeInTheDocument();

    store.addToCart({ item: laptop });
    await nextTick();
    expect(link()).toHaveAttribute(
        "aria-label",
        `Cart: 2 items, ${formatPrice(20000)}`,
    );

    store.setQuantity({ item: laptop, quantity: 1 });
    await nextTick();
    expect(live(container)?.textContent).toBe(one);
});
