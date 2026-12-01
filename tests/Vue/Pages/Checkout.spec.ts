import "@testing-library/jest-dom/vitest";
import { render, screen } from "@testing-library/vue";
import { createPinia, setActivePinia } from "pinia";

import Checkout from "../../../resources/js/pages/Checkout.vue";
import { RouterLink } from "../helpers";

vi.mock("vue-router", () => ({ useRouter: () => ({ push: vi.fn() }) }));
vi.mock("@stripe/stripe-js", () => ({ loadStripe: vi.fn() }));

beforeEach(() => setActivePinia(createPinia()));

test("renders the checkout page title and the order flow", () => {
    render(Checkout, {
        global: { components: { "router-link": RouterLink } },
    });

    expect(
        screen.getByRole("heading", { level: 1, name: "Checkout" }),
    ).toBeInTheDocument();
    expect(screen.getByText(/Guest checkout in two steps/)).toBeInTheDocument();
    expect(
        screen.getByRole("heading", { name: "Cart is currently empty" }),
    ).toBeInTheDocument();
    expect(document.title).toBe("Checkout · Hyllekant");
});
