import "@testing-library/jest-dom/vitest";
import { fireEvent, screen, waitFor } from "@testing-library/vue";

import Register from "../../../resources/js/pages/auth/Register.vue";
import { useAuth } from "../../../resources/js/store/useAuth";
import { axiosError, kari } from "./fixtures";
import { renderPage } from "./renderPage";

const fill = async () => {
    await fireEvent.update(screen.getByLabelText("Name"), kari.name);
    await fireEvent.update(screen.getByLabelText("Email"), kari.email);
    await fireEvent.update(
        screen.getByLabelText("Password"),
        "long passphrase",
    );
};

test("asks for three fields, with no password confirmation", async () => {
    await renderPage(Register, "/register");

    expect(
        screen.getByRole("heading", { level: 1, name: "Create account" }),
    ).toBeInTheDocument();
    expect(screen.getAllByRole("textbox")).toHaveLength(2);
    expect(screen.getByLabelText("Password")).toHaveAttribute(
        "autocomplete",
        "new-password",
    );
    expect(screen.queryByLabelText(/confirm/i)).not.toBeInTheDocument();
    expect(
        screen.getByRole("link", { name: "Set a password" }),
    ).toHaveAttribute("href", "/forgot-password");
    expect(
        screen.getByRole("complementary", { name: "Demo note" }),
    ).toBeInTheDocument();
});

test("creates the account and lands on /account", async () => {
    const { router } = await renderPage(Register, "/register");
    const register = vi.spyOn(useAuth(), "register").mockResolvedValue(kari);

    await fill();
    await fireEvent.click(
        screen.getByRole("button", { name: "Create account" }),
    );

    await waitFor(() =>
        expect(router.currentRoute.value.path).toBe("/account"),
    );
    expect(register).toHaveBeenCalledWith({
        name: kari.name,
        email: kari.email,
        password: "long passphrase",
    });
});

test("puts a server error on its field and moves focus there", async () => {
    await renderPage(Register, "/register");
    const taken = "An account already exists for this email.";
    vi.spyOn(useAuth(), "register").mockRejectedValue(
        axiosError(422, { errors: { email: [taken] } }),
    );

    await fill();
    await fireEvent.click(
        screen.getByRole("button", { name: "Create account" }),
    );

    await waitFor(() =>
        expect(screen.getByRole("alert")).toHaveTextContent(taken),
    );
    await waitFor(() => expect(screen.getByLabelText("Email")).toHaveFocus());
    expect(screen.getAllByText(taken)).toHaveLength(2);
});
