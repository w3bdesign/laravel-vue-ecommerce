import "@testing-library/jest-dom/vitest";
import { fireEvent, screen, waitFor } from "@testing-library/vue";

import ForgotPassword from "../../../resources/js/pages/auth/ForgotPassword.vue";
import { useAuth } from "../../../resources/js/store/useAuth";
import { axiosError, kari } from "./fixtures";
import { renderPage } from "./renderPage";

test("confirms without saying whether the account exists, and can start over", async () => {
    await renderPage(ForgotPassword, "/forgot-password");
    vi.spyOn(useAuth(), "forgotPassword").mockResolvedValue(
        "If an account exists for that email, a reset link is on its way.",
    );

    await fireEvent.update(screen.getByLabelText("Email"), kari.email);
    await fireEvent.click(
        screen.getByRole("button", { name: "Email me a reset link" }),
    );

    const status = await screen.findByRole("status");
    expect(status).toHaveTextContent("If an account exists");
    await waitFor(() =>
        expect(
            screen.getByRole("heading", { name: "Check your inbox" }),
        ).toHaveFocus(),
    );

    await fireEvent.click(
        screen.getByRole("button", { name: "try another email" }),
    );
    expect(screen.getByLabelText("Email")).toBeInTheDocument();
});

test("reports throttling", async () => {
    await renderPage(ForgotPassword, "/forgot-password");
    vi.spyOn(useAuth(), "forgotPassword").mockRejectedValue(
        axiosError(429, {}, { "retry-after": "30" }),
    );

    await fireEvent.update(screen.getByLabelText("Email"), kari.email);
    await fireEvent.click(
        screen.getByRole("button", { name: "Email me a reset link" }),
    );

    await waitFor(() =>
        expect(screen.getByRole("alert")).toHaveTextContent(
            "Too many attempts. Try again in 30 seconds.",
        ),
    );
});
