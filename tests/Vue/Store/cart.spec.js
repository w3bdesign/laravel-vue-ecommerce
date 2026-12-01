import { createPinia, setActivePinia } from "pinia";
import { MAX_QUANTITY, useCart } from "../../../resources/js/store/useCart";

const laptop = {
    id: 1,
    slug: "aurora-air-13",
    name: "Aurora Air 13",
    price: 12990,
};
const other = { id: 2, slug: "ledger-x1", name: "Ledger X1", price: 17490 };

beforeEach(() => setActivePinia(createPinia()));

test("adding the same product twice merges into one line", () => {
    const cart = useCart();
    cart.addToCart({ item: laptop });
    cart.addToCart({ item: laptop });
    cart.addToCart({ item: other });

    expect(cart.getCartContent).toHaveLength(2);
    expect(cart.getCartQuantity).toBe(3);
    expect(cart.getCartTotal).toBe(12990 * 2 + 17490);
    expect(cart.quantityOf("aurora-air-13")).toBe(2);
});

test("does not mutate the product object it was given", () => {
    const cart = useCart();
    cart.addToCart({ item: laptop });

    expect(laptop).not.toHaveProperty("quantity");
});

test("quantity is capped and dropping to zero removes the line", () => {
    const cart = useCart();
    cart.addToCart({ item: laptop });

    cart.setQuantity({ item: laptop, quantity: 99 });
    expect(cart.quantityOf(laptop.slug)).toBe(MAX_QUANTITY);

    cart.setQuantity({ item: laptop, quantity: 0 });
    expect(cart.getCartContent).toHaveLength(0);
});

test("orderLines sends only ids and quantities to the API", () => {
    const cart = useCart();
    cart.addToCart({ item: laptop });
    cart.addToCart({ item: other });
    cart.addToCart({ item: other });

    expect(cart.orderLines).toEqual([
        { id: 1, quantity: 1 },
        { id: 2, quantity: 2 },
    ]);
});
