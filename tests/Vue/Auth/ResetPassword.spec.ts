import "@testing-library/jest-dom/vitest";
import { fireEvent, screen, waitFor } from "@testing-library/vue";

import ResetPassword from "../../../resources/js/pages/auth/ResetPassword.vue";
import { useAuth } from "../../../resources/js/store/useAuth";
import { axiosError, kari } from "./fixtures";
import { renderPage } from "./renderPage";

const PATTERN = "/reset-password/:token";

test("prefills the email from the link, saves and signs in", async () => {
    const { router } = await renderPage(
        ResetPassword,
        "/reset-password/t0k?email=kari%40example.com",
        PATTERN,
    );
    const reset = vi.spyOn(useAuth(), "resetPassword").mockResolvedValue(kari);

    expect(screen.getByLabelText("Email")).toHaveValue(kari.email);
    await fireEvent.update(
        screen.getByLabelText("New password"),
        "brand new phrase",
    );
    await fireEvent.click(
        screen.getByRole("button", { name: "Save password and sign in" }),
    );

    await waitFor(() =>
        expect(router.currentRoute.value.fullPath).toBe("/account?reset=1"),
    );
    expect(reset).toHaveBeenCalledWith({
        token: "t0k",
        email: kari.email,
        password: "brand new phrase",
    });
});

test("an expired link says how to recover", async () => {
    await renderPage(ResetPassword, "/reset-password/old", PATTERN);
    const expired =
        "This reset link has expired or was already used. Request a new one.";
    vi.spyOn(useAuth(), "resetPassword").mockRejectedValue(
        axiosError(422, { errors: { email: [expired] } }),
    );

    expect(screen.getByLabelText("Email")).toHaveValue("");
    await fireEvent.update(screen.getByLabelText("Email"), kari.email);
    await fireEvent.update(
        screen.getByLabelText("New password"),
        "brand new phrase",
    );
    await fireEvent.click(
        screen.getByRole("button", { name: "Save password and sign in" }),
    );

    await waitFor(() =>
        expect(screen.getByRole("alert")).toHaveTextContent(expired),
    );
    expect(
        screen.getByRole("link", { name: "Request a new one" }),
    ).toBeInTheDocument();
});
