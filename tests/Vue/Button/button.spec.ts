import "@testing-library/jest-dom/vitest";
import { render, screen } from "@testing-library/vue";

import BaseButton from "../../../resources/js/components/base/BaseButton.vue";
import { buttonClass } from "../../../resources/js/components/base/buttonClasses";
import { RouterLink } from "../helpers";

test("renders a primary, medium <button type=button> by default", () => {
    render(BaseButton, { slots: { default: "Button test" } });

    const button = screen.getByRole("button", { name: "Button test" });
    expect(button).toHaveAttribute("type", "button");
    expect(button.className).toBe(buttonClass("primary", "md"));
    expect(button).not.toHaveClass("w-full");
});

test("applies variant, size, type and block", () => {
    render(BaseButton, {
        props: { variant: "outline", size: "lg", type: "submit", block: true },
        slots: { default: "Send" },
    });

    const button = screen.getByRole("button", { name: "Send" });
    expect(button).toHaveAttribute("type", "submit");
    expect(button).toHaveClass(
        "w-full",
        ...buttonClass("outline", "lg").split(" "),
    );
});

test("renders a router-link without a type when given a destination", () => {
    render(BaseButton, {
        props: { to: "/products", variant: "secondary" },
        slots: { default: "Browse" },
        global: { components: { "router-link": RouterLink } },
    });

    const link = screen.getByRole("link", { name: "Browse" });
    expect(link).not.toHaveAttribute("type");
    expect(screen.queryByRole("button")).toBeNull();
});
