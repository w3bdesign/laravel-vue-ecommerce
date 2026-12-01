import "@testing-library/jest-dom/vitest";
import { fireEvent, render, screen } from "@testing-library/vue";
import { createPinia, setActivePinia } from "pinia";

import AddToCartButton from "../../../resources/js/components/Products/AddToCartButton.vue";
import { useCart } from "../../../resources/js/store/useCart";
import { makeProduct } from "./fixtures";

beforeEach(() => setActivePinia(createPinia()));

test("adds the product to the cart on every click", async () => {
    const product = makeProduct();
    const store = useCart();
    const addToCart = vi.spyOn(store, "addToCart");

    render(AddToCartButton, { props: { product } });

    const button = screen.getByRole("button", { name: /add to cart/i });
    await fireEvent.click(button);
    await fireEvent.click(button);

    expect(addToCart).toHaveBeenCalledWith({ item: product });
    expect(store.quantityOf(product.slug)).toBe(2);
});

test("passes size and block through to the button", () => {
    render(AddToCartButton, {
        props: { product: makeProduct(), size: "lg", block: true },
    });

    expect(screen.getByRole("button", { name: /add to cart/i })).toHaveClass(
        "w-full",
    );
});
