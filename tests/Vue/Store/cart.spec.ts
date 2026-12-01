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

test("adding beyond the maximum keeps the line capped", () => {
    const cart = useCart();
    for (let i = 0; i < MAX_QUANTITY + 2; i++) {
        cart.addToCart({ item: laptop });
    }

    expect(cart.quantityOf(laptop.slug)).toBe(MAX_QUANTITY);
});

test("setQuantity ignores products that are not in the cart", () => {
    const cart = useCart();
    cart.addToCart({ item: laptop });

    cart.setQuantity({ item: other, quantity: 4 });

    expect(cart.getCartContent).toHaveLength(1);
    expect(cart.quantityOf(other.slug)).toBe(0);
});

test("setQuantity sets an in-range quantity", () => {
    const cart = useCart();
    cart.addToCart({ item: laptop });

    cart.setQuantity({ item: laptop, quantity: 3 });

    expect(cart.quantityOf(laptop.slug)).toBe(3);
});

test("removes single lines and clears the whole cart", () => {
    const cart = useCart();
    cart.addToCart({ item: laptop });
    cart.addToCart({ item: other });

    cart.removeProductFromCart({ item: laptop });
    expect(cart.getCartContent.map((line) => line.slug)).toEqual([other.slug]);

    cart.clearCart();
    expect(cart.getCartContent).toEqual([]);
    expect(cart.getCartQuantity).toBe(0);
    expect(cart.getCartTotal).toBe(0);
});

test("stores and clears customer details without keeping a reference", () => {
    const cart = useCart();
    const customer = { firstName: "Kari", email: "kari@example.com" };

    cart.saveCustomerDetails(customer);
    customer.firstName = "Changed";

    expect(cart.getCustomerDetails).toEqual({
        firstName: "Kari",
        email: "kari@example.com",
    });

    cart.clearCustomer();
    expect(cart.getCustomerDetails).toEqual({});
});

test("stores and clears the last order", () => {
    const cart = useCart();
    const order = { id: 7, transaction_id: "pi_123", total: 1299000 };

    cart.saveOrder(order);
    expect(cart.getOrderDetails).toEqual(order);

    cart.clearOrder();
    expect(cart.getOrderDetails).toEqual({});
});
