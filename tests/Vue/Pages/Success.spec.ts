import "@testing-library/jest-dom/vitest";
import { render, screen } from "@testing-library/vue";
import { createPinia, setActivePinia } from "pinia";

import Success from "../../../resources/js/pages/Success.vue";
import { useCart } from "../../../resources/js/store/useCart";
import { formatPrice } from "../../../resources/js/utils/functions";
import type { Order } from "../../../resources/js/types/api";
import { RouterLink } from "../helpers";

const leave = vi.hoisted(() => ({
    guard: undefined as undefined | (() => unknown),
}));

vi.mock("vue-router", () => ({
    onBeforeRouteLeave: (guard: () => unknown) => {
        leave.guard = guard;
    },
}));

const order: Order = {
    id: 42,
    transaction_id: "pi_test_123",
    total: 3498000,
    products: [
        {
            id: 1,
            name: "Aurora Air 13",
            slug: "aurora-air-13",
            imageUrl: "/a.jpg",
            quantity: 2,
            unit_price: 12990,
        },
        {
            id: 2,
            name: "Pebble Chromebook 14",
            slug: "pebble-chromebook-14",
            imageUrl: "/p.jpg",
            quantity: 1,
            unit_price: 9000,
        },
    ],
};

const nbsp = (text: string) => text.replace(/\s/g, " ");

beforeEach(() => {
    setActivePinia(createPinia());
    leave.guard = undefined;
});

const renderSuccess = () =>
    render(Success, {
        global: { components: { "router-link": RouterLink } },
    });

test("confirms the last order with its lines, total and reference", () => {
    useCart().saveOrder(order);

    renderSuccess();

    expect(
        screen.getByRole("heading", { level: 1, name: "Order #42 confirmed" }),
    ).toBeInTheDocument();
    expect(screen.getByText("2 × Aurora Air 13")).toBeInTheDocument();
    expect(screen.getByText(nbsp(formatPrice(12990 * 2)))).toBeInTheDocument();
    expect(screen.getByText(nbsp(formatPrice(34980)))).toBeInTheDocument();
    expect(screen.getByText(/pi_test_123/)).toBeInTheDocument();
    expect(document.title).toBe("Order confirmed · Hyllekant");
});

test("shows a zero total when the order has no total", () => {
    useCart().order = { id: 7, transaction_id: "pi_x" };

    renderSuccess();

    expect(screen.getByText(nbsp(formatPrice(0)))).toBeInTheDocument();
    expect(screen.queryAllByRole("listitem")).toHaveLength(0);
});

test("shows an empty state without a recent order", () => {
    renderSuccess();

    expect(
        screen.getByRole("heading", { level: 1, name: "No recent order" }),
    ).toBeInTheDocument();
    expect(
        screen.getByRole("link", { name: "Browse laptops" }),
    ).toBeInTheDocument();
});

test("forgets the order when the user leaves the page", () => {
    const store = useCart();
    store.saveOrder(order);
    const clearOrder = vi.spyOn(store, "clearOrder");

    renderSuccess();

    expect(clearOrder).not.toHaveBeenCalled();
    leave.guard?.();
    expect(clearOrder).toHaveBeenCalledTimes(1);
});
