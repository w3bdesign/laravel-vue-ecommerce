import "@testing-library/jest-dom/vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/vue";
import { createPinia, setActivePinia } from "pinia";
import { createMemoryHistory, createRouter } from "vue-router";
import useSWRV from "swrv";
import type { IResponse } from "swrv/dist/types";

import Account from "../../../resources/js/pages/Account.vue";
import { useAuth } from "../../../resources/js/store/useAuth";
import type { AccountOrder, Paginated } from "../../../resources/js/types/api";
import { axiosError, kari } from "../Auth/fixtures";
import { swrvResponse } from "../helpers";

vi.mock("swrv", () => ({ default: vi.fn() }));

const mockOrders = (response: IResponse<Paginated<AccountOrder>, Error>) =>
    vi
        .mocked(useSWRV<Paginated<AccountOrder>, Error>)
        .mockReturnValue(response);

const Blank = { template: "<div />" };

const renderAccount = async (path = "/account", user = kari) => {
    setActivePinia(createPinia());
    useAuth().user = user;
    const router = createRouter({
        history: createMemoryHistory(),
        routes: [
            { path: "/", component: Blank },
            { path: "/products", component: Blank },
            { path: "/account", component: Account },
        ],
    });
    await router.push(path);
    await router.isReady();
    render(Account, { global: { plugins: [router] } });
    return router;
};

beforeEach(() => {
    mockOrders(
        swrvResponse<Paginated<AccountOrder>>({
            data: [],
            meta: { current_page: 1, last_page: 1, total: 0 },
        }),
    );
});

test("shows who is signed in and their orders", async () => {
    await renderAccount();

    expect(
        screen.getByRole("heading", { level: 1, name: "Your account" }),
    ).toBeInTheDocument();
    expect(screen.getByText(`Signed in as ${kari.email}`)).toBeInTheDocument();
    expect(screen.getByText("Confirmed")).toBeInTheDocument();
    expect(screen.getByText("No orders yet")).toBeInTheDocument();
    expect(
        screen.queryByRole("heading", { name: "Confirm your email" }),
    ).not.toBeInTheDocument();
});

test("renders nothing without a user", async () => {
    setActivePinia(createPinia());
    const router = createRouter({
        history: createMemoryHistory(),
        routes: [{ path: "/", component: Blank }],
    });
    await router.push("/");
    const { container } = render(Account, { global: { plugins: [router] } });

    expect(container).toBeEmptyDOMElement();
});

test.each([
    ["/account?verified=1", "Email confirmed. Your order history is unlocked."],
    ["/account?reset=1", "Password changed. You're signed in."],
])("%s shows a confirmation", async (path, message) => {
    await renderAccount(path);

    expect(screen.getByRole("status")).toHaveTextContent(message);
});

test("an unconfirmed email locks orders and can resend the link", async () => {
    await renderAccount("/account", { ...kari, emailVerified: false });
    const resend = vi
        .spyOn(useAuth(), "resendVerification")
        .mockResolvedValue();

    expect(
        screen.getByRole("heading", { name: "Confirm your email" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Not confirmed yet")).toBeInTheDocument();
    expect(
        screen.getByText(
            /Your orders appear here once your email is confirmed/,
        ),
    ).toBeInTheDocument();
    expect(useSWRV).not.toHaveBeenCalled();

    await fireEvent.click(
        screen.getByRole("button", { name: "Send the link again" }),
    );

    await waitFor(() =>
        expect(
            screen.getByText("Sent. It can take a minute to arrive."),
        ).toBeInTheDocument(),
    );
    expect(resend).toHaveBeenCalledTimes(1);
});

test("a throttled resend explains the wait", async () => {
    await renderAccount("/account", { ...kari, emailVerified: false });
    vi.spyOn(useAuth(), "resendVerification").mockRejectedValue(
        axiosError(429),
    );

    await fireEvent.click(
        screen.getByRole("button", { name: "Send the link again" }),
    );

    await waitFor(() =>
        expect(
            screen.getByText("Too many attempts. Wait a minute and try again."),
        ).toHaveClass("block"),
    );
});

test("signing out returns to the shop", async () => {
    const router = await renderAccount();
    const logout = vi.spyOn(useAuth(), "logout").mockResolvedValue();

    await fireEvent.click(screen.getByRole("button", { name: "Sign out" }));

    await waitFor(() => expect(router.currentRoute.value.path).toBe("/"));
    expect(logout).toHaveBeenCalled();
});

test("a failed sign-out keeps the customer here and says so", async () => {
    const router = await renderAccount();
    vi.spyOn(useAuth(), "logout").mockRejectedValue(axiosError(419));

    await fireEvent.click(screen.getByRole("button", { name: "Sign out" }));

    await waitFor(() =>
        expect(screen.getByRole("alert")).toHaveTextContent(
            "Couldn't sign out. Your session expired. Try again.",
        ),
    );
    expect(router.currentRoute.value.path).toBe("/account");
});
