import "@testing-library/jest-dom/vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/vue";
import { createPinia, setActivePinia } from "pinia";
import { plugin as formKit, defaultConfig } from "@formkit/vue";
import type { Stripe } from "@stripe/stripe-js";
import axios, { AxiosError, AxiosHeaders, type AxiosResponse } from "axios";

import OrderCheckout from "../../../resources/js/components/Checkout/OrderCheckout.vue";
import { useCart } from "../../../resources/js/store/useCart";
import type { Customer } from "../../../resources/js/types/cart";
import type { Order } from "../../../resources/js/types/api";
import { getStripe } from "../../../resources/js/utils/stripe";
import { RouterLink } from "../helpers";

const push = vi.hoisted(() => vi.fn());

vi.mock("vue-router", () => ({ useRouter: () => ({ push }) }));
vi.mock("../../../resources/js/utils/stripe", () => ({ getStripe: vi.fn() }));

const customer: Customer = {
    firstName: "Kari",
    lastName: "Nordmann",
    address: "Storgata 1",
    zipcode: "0155",
    city: "Oslo",
    state: "Oslo",
    email: "kari@example.com",
};

const laptop = {
    id: 4,
    slug: "aurora-air-13",
    name: "Aurora Air 13",
    price: 12990,
    imageUrl: "/images/products/aurora-air-13.jpg",
};

const order: Order = { id: 9, transaction_id: "pi_9", total: 2598000 };

const card = { mount: vi.fn(), destroy: vi.fn() };
const createPaymentMethod = vi.fn();
const create = vi.fn(() => card);

const elements = vi.fn();
elements.mockReturnValue({ create });

const fakeStripe: Pick<Stripe, "elements" | "createPaymentMethod"> = {
    elements,
    createPaymentMethod,
};

const axiosError = (status: number, data: { message?: string }) => {
    const config = { headers: new AxiosHeaders() };
    const response: AxiosResponse<{ message?: string }> = {
        status,
        statusText: "",
        headers: {},
        config,
        data,
    };
    return new AxiosError(
        "Request failed",
        "ERR_BAD_RESPONSE",
        config,
        null,
        response,
    );
};

const fillStore = ({ withCustomer = true } = {}) => {
    const store = useCart();
    store.addToCart({ item: laptop });
    store.addToCart({ item: laptop });
    if (withCustomer) {
        store.saveCustomerDetails(customer);
    }
    return store;
};

const renderCheckout = () =>
    render(OrderCheckout, {
        global: {
            plugins: [[formKit, defaultConfig()]],
            components: { RouterLink },
        },
    });

const submitButton = () =>
    screen.getByRole("button", { name: /submit order/i });

beforeEach(() => {
    setActivePinia(createPinia());
    vi.mocked(getStripe).mockResolvedValue(fakeStripe as Stripe);
    createPaymentMethod.mockResolvedValue({ paymentMethod: { id: "pm_1" } });
});

afterEach(() => {
    vi.restoreAllMocks();
    vi.clearAllMocks();
});

test("destroys the card element when leaving checkout", async () => {
    fillStore();
    const { unmount } = renderCheckout();
    await waitFor(() => expect(card.mount).toHaveBeenCalled());

    unmount();

    expect(card.destroy).toHaveBeenCalledOnce();
});

test("does not mount a card if checkout closed while Stripe was loading", async () => {
    let finish!: (value: Stripe) => void;
    vi.mocked(getStripe).mockReturnValue(
        new Promise((resolve) => {
            finish = resolve;
        }),
    );
    fillStore();
    const { unmount } = renderCheckout();

    unmount();
    finish(fakeStripe as Stripe);
    await Promise.resolve();

    expect(create).not.toHaveBeenCalled();
    expect(card.mount).not.toHaveBeenCalled();
});

test("shows an empty-cart message and skips Stripe when the cart is empty", () => {
    renderCheckout();

    expect(
        screen.getByRole("heading", { name: "Cart is currently empty" }),
    ).toBeInTheDocument();
    expect(
        screen.getByRole("link", { name: "Browse laptops" }),
    ).toBeInTheDocument();
    expect(getStripe).not.toHaveBeenCalled();
});

test("asks for details before payment, then lets the customer edit them", async () => {
    const store = fillStore({ withCustomer: false });
    renderCheckout();

    expect(
        screen.getByText("Save your details to unlock payment."),
    ).toBeInTheDocument();
    expect(screen.getByLabelText("First name")).toBeInTheDocument();

    store.saveCustomerDetails(customer);
    expect(await screen.findByText("Kari Nordmann")).toBeInTheDocument();
    expect(
        screen.queryByText("Save your details to unlock payment."),
    ).not.toBeInTheDocument();

    await fireEvent.click(screen.getByRole("button", { name: "Edit" }));
    expect(store.getCustomerDetails).toEqual({});
    expect(await screen.findByLabelText("First name")).toBeInTheDocument();
});

test("mounts the Stripe card element", async () => {
    fillStore();
    renderCheckout();

    await waitFor(() => expect(card.mount).toHaveBeenCalledTimes(1));
    expect(create).toHaveBeenCalledWith("card", expect.any(Object));
    expect(card.mount).toHaveBeenCalledWith(expect.any(HTMLElement));
});

test("places the order with ids and quantities only, then goes to success", async () => {
    const store = fillStore();
    const post = vi.spyOn(axios, "post").mockResolvedValue({ data: order });
    renderCheckout();
    await waitFor(() => expect(card.mount).toHaveBeenCalled());

    await fireEvent.click(submitButton());

    await waitFor(() => expect(push).toHaveBeenCalledWith("/success"));
    expect(createPaymentMethod).toHaveBeenCalledWith({
        type: "card",
        card,
        billing_details: {
            name: "Kari Nordmann",
            email: customer.email,
            address: {
                line1: customer.address,
                city: customer.city,
                state: customer.state,
                postal_code: customer.zipcode,
            },
        },
    });
    expect(post).toHaveBeenCalledWith("/api/purchase", {
        ...customer,
        cart: [{ id: laptop.id, quantity: 2 }],
        payment_method_id: "pm_1",
    });
    expect(store.getOrderDetails).toEqual(order);
    expect(store.getCartContent).toEqual([]);
    expect(store.getCustomerDetails).toEqual({});
});

test("shows a processing state while the payment is in flight", async () => {
    fillStore();
    let resolve: (value: { data: Order }) => void = () => {};
    vi.spyOn(axios, "post").mockReturnValue(
        new Promise((done) => {
            resolve = done;
        }),
    );
    renderCheckout();
    await waitFor(() => expect(card.mount).toHaveBeenCalled());

    await fireEvent.click(submitButton());

    const busy = await screen.findByRole("button", {
        name: /processing payment/i,
    });
    expect(busy).toBeDisabled();

    resolve({ data: order });
    await waitFor(() => expect(push).toHaveBeenCalledWith("/success"));
});

test("explains that the payment form is still loading when Stripe is unavailable", async () => {
    vi.mocked(getStripe).mockResolvedValue(null);
    fillStore();
    renderCheckout();
    await waitFor(() => expect(getStripe).toHaveBeenCalled());

    await fireEvent.click(submitButton());

    expect(await screen.findByRole("alert")).toHaveTextContent(
        "The payment form is still loading. Please try again.",
    );
    expect(create).not.toHaveBeenCalled();
});

test.each([
    [
        "a Stripe card error",
        { error: { message: "Your card was declined." } },
        "Your card was declined.",
    ],
    [
        "a Stripe error without a message",
        { error: {} },
        "Check the card details and try again.",
    ],
    [
        "a missing payment method",
        { paymentMethod: {} },
        "Check the card details and try again.",
    ],
])("shows %s and does not call the API", async (_case, result, message) => {
    fillStore();
    createPaymentMethod.mockResolvedValue(result);
    const post = vi.spyOn(axios, "post");
    renderCheckout();
    await waitFor(() => expect(card.mount).toHaveBeenCalled());

    await fireEvent.click(submitButton());

    expect(await screen.findByRole("alert")).toHaveTextContent(message);
    expect(post).not.toHaveBeenCalled();
    expect(submitButton()).toBeEnabled();
});

test.each([
    [
        422,
        { message: "The cart.0.id field is invalid." },
        "Some order details were rejected. Check your details and cart, then try again.",
    ],
    [
        402,
        { message: "Your card has insufficient funds." },
        "Your card has insufficient funds.",
    ],
    [500, {}, "The payment could not be completed. Please try again."],
])(
    "maps an API %i response to a user-safe message",
    async (status, data, message) => {
        const store = fillStore();
        vi.spyOn(axios, "post").mockRejectedValue(axiosError(status, data));
        renderCheckout();
        await waitFor(() => expect(card.mount).toHaveBeenCalled());

        await fireEvent.click(submitButton());

        expect(await screen.findByRole("alert")).toHaveTextContent(message);
        expect(push).not.toHaveBeenCalled();
        expect(store.getCartQuantity).toBe(2);
    },
);

test("shows the error message for network failures without a response", async () => {
    fillStore();
    vi.spyOn(axios, "post").mockRejectedValue(new AxiosError("Network Error"));
    renderCheckout();
    await waitFor(() => expect(card.mount).toHaveBeenCalled());

    await fireEvent.click(submitButton());

    expect(await screen.findByRole("alert")).toHaveTextContent("Network Error");
});

test("falls back to a generic message for non-Error failures", async () => {
    fillStore();
    createPaymentMethod.mockRejectedValue("boom");
    renderCheckout();
    await waitFor(() => expect(card.mount).toHaveBeenCalled());

    await fireEvent.click(submitButton());

    expect(await screen.findByRole("alert")).toHaveTextContent(
        "The payment could not be completed. Please try again.",
    );
});

test("clears a previous error when retrying", async () => {
    fillStore();
    createPaymentMethod.mockResolvedValueOnce({
        error: { message: "Declined." },
    });
    vi.spyOn(axios, "post").mockResolvedValue({ data: order });
    renderCheckout();
    await waitFor(() => expect(card.mount).toHaveBeenCalled());

    await fireEvent.click(submitButton());
    expect(await screen.findByRole("alert")).toHaveTextContent("Declined.");

    await fireEvent.click(submitButton());
    await waitFor(() => expect(push).toHaveBeenCalledWith("/success"));
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
});
