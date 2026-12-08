import "@testing-library/jest-dom/vitest";
import { fireEvent, render, screen } from "@testing-library/vue";
import { plugin as formKit, defaultConfig } from "@formkit/vue";

import PasswordField from "../../../resources/js/components/Auth/PasswordField.vue";

test("shows and hides what was typed", async () => {
    render(PasswordField, {
        props: {
            name: "password",
            label: "Password",
            autocomplete: "new-password",
            help: "At least 8 characters.",
        },
        global: { plugins: [[formKit, defaultConfig()]] },
    });
    const input = screen.getByLabelText("Password");
    expect(input).toHaveAttribute("type", "password");
    expect(screen.getByText("At least 8 characters.")).toBeInTheDocument();

    const toggle = screen.getByRole("button", { name: "Show password" });
    await fireEvent.click(toggle);

    expect(input).toHaveAttribute("type", "text");
    const hide = screen.getByRole("button", { name: "Hide password" });

    await fireEvent.click(hide);
    expect(input).toHaveAttribute("type", "password");
});
