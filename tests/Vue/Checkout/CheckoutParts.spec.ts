import "@testing-library/jest-dom/vitest";
import { fireEvent, render, screen, within } from "@testing-library/vue";
import { createPinia, setActivePinia } from "pinia";

import CartSummary from "../../../resources/js/components/Checkout/CartSummary.vue";
import CustomerDetails from "../../../resources/js/components/Checkout/CustomerDetails.vue";
import FakeVisaDetails from "../../../resources/js/components/Checkout/FakeVisaDetails.vue";
import { MAX_QUANTITY, useCart } from "../../../resources/js/store/useCart";
import { formatPrice } from "../../../resources/js/utils/functions";
import { RouterLink } from "../helpers";

const laptop = {
    id: 1,
    slug: "aurora-air-13",
    name: "Aurora Air 13",
    price: 12990,
    imageUrl: "/images/products/aurora-air-13.jpg",
};
const other = { id: 2, slug: "ledger-x1", name: "Ledger X1", price: 17490 };

const normalise = (text: string) => text.replace(/\s+/g, " ").trim();

beforeEach(() => setActivePinia(createPinia()));

describe("CartSummary", () => {
    const renderSummary = () =>
        render(CartSummary, {
            global: { components: { "router-link": RouterLink } },
        });

    test("lists each line with its line total and the cart total", () => {
        const store = useCart();
        store.addToCart({ item: laptop });
        store.addToCart({ item: laptop });
        store.addToCart({ item: other });
        renderSummary();

        const items = screen.getAllByRole("listitem");
        expect(items).toHaveLength(2);
        expect(
            within(items[0]!).getByRole("link", { name: "Aurora Air 13" }),
        ).toBeInTheDocument();
        expect(
            within(items[0]!).getByText(normalise(formatPrice(12990 * 2)), {
                normalizer: normalise,
            }),
        ).toBeInTheDocument();
        expect(
            within(items[0]!).getByText(
                `${normalise(formatPrice(12990))} each`,
                { normalizer: normalise },
            ),
        ).toBeInTheDocument();
        expect(within(items[0]!).getByRole("status")).toHaveTextContent("2");
        expect(screen.getByText("Total")).toBeInTheDocument();
    });

    test("quantity buttons and remove update the store", async () => {
        const store = useCart();
        store.addToCart({ item: laptop });
        store.addToCart({ item: other });
        const setQuantity = vi.spyOn(store, "setQuantity");
        const remove = vi.spyOn(store, "removeProductFromCart");
        renderSummary();

        await fireEvent.click(
            screen.getByRole("button", {
                name: "Increase quantity of Aurora Air 13",
            }),
        );
        expect(setQuantity).toHaveBeenLastCalledWith({
            item: expect.objectContaining({ slug: laptop.slug }),
            quantity: 2,
        });
        expect(store.quantityOf(laptop.slug)).toBe(2);

        await fireEvent.click(
            screen.getByRole("button", {
                name: "Decrease quantity of Aurora Air 13",
            }),
        );
        expect(store.quantityOf(laptop.slug)).toBe(1);

        await fireEvent.click(
            screen.getByRole("button", { name: /Remove\s*Ledger X1/ }),
        );
        expect(remove).toHaveBeenCalledWith({
            item: expect.objectContaining({ slug: other.slug }),
        });
        expect(await screen.findAllByRole("listitem")).toHaveLength(1);
    });

    test("disables increase at the maximum quantity", () => {
        const store = useCart();
        store.addToCart({ item: laptop });
        store.setQuantity({ item: laptop, quantity: MAX_QUANTITY });
        renderSummary();

        expect(
            screen.getByRole("button", {
                name: "Increase quantity of Aurora Air 13",
            }),
        ).toBeDisabled();
        expect(
            screen.getByRole("button", {
                name: "Decrease quantity of Aurora Air 13",
            }),
        ).toBeEnabled();
    });
});

describe("CustomerDetails", () => {
    test("shows the saved customer as labelled rows", () => {
        useCart().saveCustomerDetails({
            firstName: "Kari",
            lastName: "Nordmann",
            address: "Storgata 1",
            zipcode: "0155",
            city: "Oslo",
            state: "Viken",
            email: "kari@example.com",
        });
        render(CustomerDetails);

        const value = (label: string) =>
            screen.getByText(label).nextElementSibling?.textContent;

        expect(value("Name")).toBe("Kari Nordmann");
        expect(value("Email")).toBe("kari@example.com");
        expect(value("Address")).toBe("Storgata 1");
        expect(value("Postcode and city")).toBe("0155 Oslo");
        expect(value("County / state")).toBe("Viken");
    });
});

describe("FakeVisaDetails", () => {
    test("shows the Stripe test card number", () => {
        render(FakeVisaDetails);

        const aside = screen.getByRole("complementary", { name: "Test card" });
        expect(aside).toHaveTextContent("4242 4242 4242 4242");
        expect(aside).toHaveTextContent(
            "Any future date, any CVC, any postcode",
        );
    });
});
