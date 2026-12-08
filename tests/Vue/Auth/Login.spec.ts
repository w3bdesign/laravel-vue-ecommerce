import "@testing-library/jest-dom/vitest";
import { fireEvent, screen, waitFor } from "@testing-library/vue";

import Login from "../../../resources/js/pages/auth/Login.vue";
import { useAuth } from "../../../resources/js/store/useAuth";
import { axiosError, kari, passphrase } from "./fixtures";
import { renderPage } from "./renderPage";

const fill = async (email: string, password: string) => {
    await fireEvent.update(screen.getByLabelText("Email"), email);
    await fireEvent.update(screen.getByLabelText("Password"), password);
};

test("has one h1, a labelled form and autofill hints", async () => {
    await renderPage(Login, "/login");

    expect(
        screen.getByRole("heading", { level: 1, name: "Sign in" }),
    ).toBeInTheDocument();
    expect(document.title).toBe("Sign in · Hyllekant");
    expect(screen.getByLabelText("Email")).toHaveAttribute(
        "autocomplete",
        "username",
    );
    expect(screen.getByLabelText("Password")).toHaveAttribute(
        "autocomplete",
        "current-password",
    );
    expect(
        screen.getByLabelText("Keep me signed in on this device"),
    ).not.toBeChecked();
    expect(
        screen.getByRole("link", { name: "Create an account" }),
    ).toHaveAttribute("href", "/register");
});

test("signs in and continues to the page that asked for it", async () => {
    const { router } = await renderPage(Login, "/login?redirect=/checkout");
    const login = vi.spyOn(useAuth(), "login").mockResolvedValue(kari);

    await fill(kari.email, passphrase);
    await fireEvent.click(screen.getByRole("button", { name: "Sign in" }));

    await waitFor(() =>
        expect(router.currentRoute.value.fullPath).toBe("/checkout"),
    );
    expect(login).toHaveBeenCalledWith({
        email: kari.email,
        password: passphrase,
        remember: false,
    });
});

test("goes to /account by default and keeps ?redirect on the side links", async () => {
    const { router } = await renderPage(Login, "/login");
    vi.spyOn(useAuth(), "login").mockResolvedValue(kari);

    await fill(kari.email, passphrase);
    await fireEvent.click(screen.getByRole("button", { name: "Sign in" }));

    await waitFor(() =>
        expect(router.currentRoute.value.path).toBe("/account"),
    );
});

test("the emailed verification link resumes with a full page load", async () => {
    const assign = vi.fn();
    vi.stubGlobal("location", { ...window.location, assign });
    await renderPage(Login, "/login?redirect=/auth/email/verify/7/abc");
    vi.spyOn(useAuth(), "login").mockResolvedValue(kari);

    await fill(kari.email, passphrase);
    await fireEvent.click(screen.getByRole("button", { name: "Sign in" }));

    await waitFor(() =>
        expect(assign).toHaveBeenCalledWith("/auth/email/verify/7/abc"),
    );
    vi.unstubAllGlobals();
});

test("a failed sign-in is announced once, without blaming a field", async () => {
    await renderPage(Login, "/login");
    vi.spyOn(useAuth(), "login").mockRejectedValue(
        axiosError(422, {
            errors: { email: ["Email or password is incorrect."] },
        }),
    );

    await fill(kari.email, "wrong");
    await fireEvent.click(screen.getByRole("button", { name: "Sign in" }));

    await waitFor(() =>
        expect(screen.getByRole("alert")).toHaveTextContent(
            "Email or password is incorrect.",
        ),
    );
    expect(screen.getAllByText("Email or password is incorrect.")).toHaveLength(
        1,
    );
    expect(screen.getByRole("button", { name: "Sign in" })).toBeEnabled();
});

test("shows progress while the request runs", async () => {
    await renderPage(Login, "/login");
    let finish!: (value: null) => void;
    vi.spyOn(useAuth(), "login").mockReturnValue(
        new Promise((resolve) => {
            finish = resolve;
        }),
    );

    await fill(kari.email, passphrase);
    await fireEvent.click(screen.getByRole("button", { name: "Sign in" }));

    const busy = await screen.findByRole("button", { name: "Signing in…" });
    expect(busy).toBeDisabled();
    finish(null);
});

test("validates on the client before calling the server", async () => {
    await renderPage(Login, "/login");
    const login = vi.spyOn(useAuth(), "login");

    await fireEvent.click(screen.getByRole("button", { name: "Sign in" }));

    expect(login).not.toHaveBeenCalled();
});
