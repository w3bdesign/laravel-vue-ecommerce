import "@testing-library/jest-dom/vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/vue";
import { createPinia, setActivePinia } from "pinia";
import { plugin as formKit, defaultConfig } from "@formkit/vue";

import OrderForm from "../../../resources/js/components/Checkout/OrderForm.vue";
import { useCart } from "../../../resources/js/store/useCart";
import type { Customer } from "../../../resources/js/types/cart";

const customer: Customer = {
    firstName: "Kari",
    lastName: "Nordmann",
    address: "Storgata 1",
    zipcode: "0155",
    city: "Oslo",
    state: "Oslo",
    email: "kari@example.com",
};

const labels: Record<keyof Customer, string> = {
    firstName: "First name",
    lastName: "Last name",
    address: "Street address",
    zipcode: "Postcode",
    city: "City",
    state: "County / state",
    email: "Email",
};

const renderForm = () =>
    render(OrderForm, { global: { plugins: [[formKit, defaultConfig()]] } });

beforeEach(() => setActivePinia(createPinia()));

test("saves the customer details when the form is valid", async () => {
    const save = vi.spyOn(useCart(), "saveCustomerDetails");
    renderForm();

    for (const [field, label] of Object.entries(labels)) {
        await fireEvent.update(
            screen.getByLabelText(label),
            customer[field as keyof Customer],
        );
    }
    await fireEvent.click(screen.getByRole("button", { name: "Save details" }));

    await waitFor(() => expect(save).toHaveBeenCalledTimes(1));
    expect(save.mock.lastCall?.[0]).toEqual(customer);
});

test("does not save and shows errors when required fields are missing", async () => {
    const save = vi.spyOn(useCart(), "saveCustomerDetails");
    const { container } = renderForm();

    await fireEvent.update(screen.getByLabelText("Email"), "not-an-email");
    await fireEvent.blur(screen.getByLabelText("Email"));
    const form = container.querySelector("form");
    if (!form) {
        throw new Error("OrderForm did not render a form");
    }
    await fireEvent.submit(form);

    expect(
        await screen.findByText("First name is required."),
    ).toBeInTheDocument();
    expect(screen.getByText("County / state is required.")).toBeInTheDocument();
    expect(
        screen.getByText("Please enter a valid email address."),
    ).toBeInTheDocument();
    expect(save).not.toHaveBeenCalled();
});

test("prefills previously saved details and uses the right input types", () => {
    useCart().saveCustomerDetails(customer);
    renderForm();

    expect(screen.getByLabelText("First name")).toHaveValue("Kari");
    expect(screen.getByLabelText("Email")).toHaveAttribute("type", "email");
    expect(screen.getByLabelText("Email")).toHaveAttribute(
        "autocomplete",
        "email",
    );
    expect(screen.getByLabelText("Postcode")).toHaveAttribute(
        "inputmode",
        "numeric",
    );
    expect(screen.getByText("Used for the order receipt.")).toBeInTheDocument();
});
