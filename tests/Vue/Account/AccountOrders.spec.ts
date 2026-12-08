import "@testing-library/jest-dom/vitest";
import { fireEvent, render, screen } from "@testing-library/vue";
import useSWRV from "swrv";
import type { IResponse } from "swrv/dist/types";

import AccountOrders from "../../../resources/js/components/Account/AccountOrders.vue";
import type { AccountOrder, Paginated } from "../../../resources/js/types/api";
import { formatDate, formatPrice } from "../../../resources/js/utils/functions";
import { RouterLink, swrvResponse } from "../helpers";

vi.mock("swrv", () => ({ default: vi.fn() }));

const mockOrders = (response: IResponse<Paginated<AccountOrder>, Error>) =>
    vi
        .mocked(useSWRV<Paginated<AccountOrder>, Error>)
        .mockReturnValue(response);

const order = (id: number): AccountOrder => ({
    id,
    transaction_id: `pi_${id}`,
    total: 2500000,
    created_at: "2026-12-01T10:00:00+00:00",
    products: [
        {
            id: 1,
            name: "Kestrel Pro 14",
            slug: "kestrel-pro-14",
            imageUrl: "",
            quantity: 2,
            unit_price: 12500,
        },
    ],
});

const page = (
    orders: AccountOrder[],
    meta: Partial<Paginated<AccountOrder>["meta"]> = {},
): Paginated<AccountOrder> => ({
    data: orders,
    meta: { current_page: 1, last_page: 1, total: orders.length, ...meta },
});

const renderOrders = () =>
    render(AccountOrders, {
        props: { userId: 7, email: "kari@example.com" },
        global: { components: { "router-link": RouterLink } },
    });

/** The cache key useSWRV was last given, resolved. */
const lastKey = (): string | null => {
    const key = vi.mocked(useSWRV).mock.lastCall?.[0];
    const value = typeof key === "function" ? key() : key;
    return typeof value === "string" ? value : null;
};

test("keys the cache by customer and fetches the page without the prefix", async () => {
    mockOrders(swrvResponse<Paginated<AccountOrder>>(undefined));
    const fetch = vi
        .spyOn(globalThis, "fetch")
        .mockResolvedValue(new Response(JSON.stringify(page([]))));
    renderOrders();

    expect(lastKey()).toBe("user:7|/api/account/orders?page=1");
    const fetcher = vi.mocked(useSWRV).mock.lastCall?.[1];
    if (typeof fetcher !== "function") {
        throw new Error("no fetcher");
    }
    await fetcher("user:7|/api/account/orders?page=1");
    expect(fetch).toHaveBeenCalledWith("/api/account/orders?page=1", {
        headers: { Accept: "application/json" },
    });
    expect(screen.getByText("Loading orders")).toBeInTheDocument();
    fetch.mockRestore();
});

test("an empty history points back to the shop", () => {
    mockOrders(swrvResponse(page([])));
    renderOrders();

    expect(screen.getByText("No orders yet")).toBeInTheDocument();
    expect(
        screen.getByText(/Anything you buy with kari@example.com/),
    ).toBeInTheDocument();
    expect(
        screen.getByRole("link", { name: "Browse laptops" }),
    ).toBeInTheDocument();
});

test("lists orders with date, lines and total", () => {
    mockOrders(swrvResponse(page([order(12), order(9)])));
    renderOrders();

    expect(
        screen.getByRole("heading", { name: "Order #12" }),
    ).toBeInTheDocument();
    expect(
        screen.getAllByText(formatDate("2026-12-01T10:00:00+00:00"))[0],
    ).toHaveAttribute("datetime", "2026-12-01T10:00:00+00:00");
    expect(
        screen.getAllByRole("link", { name: "Kestrel Pro 14" }),
    ).toHaveLength(2);
    expect(screen.queryByRole("navigation")).not.toBeInTheDocument();
});

test("shows the unit price only where it adds something", () => {
    const lines = (
        quantity: number,
        unit_price: number,
    ): AccountOrder["products"] => [
        { ...order(1).products[0]!, quantity, unit_price },
    ];
    mockOrders(
        swrvResponse(
            page([
                { ...order(3), products: lines(2, 12500) },
                { ...order(2), products: lines(1, 12500) },
                // Placed before unit prices were stored.
                { ...order(1), products: lines(2, 0) },
            ]),
        ),
    );
    const { container } = renderOrders();

    const each = [...container.querySelectorAll("li li")].map((li) =>
        li.textContent?.includes("each"),
    );
    expect(each).toEqual([true, false, false]);
    expect(
        container.querySelector("li li")?.textContent?.replace(/\s+/g, " "),
    ).toContain(`· ${formatPrice(12500)} each`.replace(/\s+/g, " "));
});

test("pages through a long history", async () => {
    mockOrders(swrvResponse(page([order(30)], { last_page: 3, total: 25 })));
    renderOrders();

    const newer = screen.getByRole("button", { name: "Newer orders" });
    const older = screen.getByRole("button", { name: "Older orders" });
    expect(newer).toBeDisabled();
    expect(screen.getByText("Page 1 of 3")).toBeInTheDocument();

    await fireEvent.click(older);
    expect(lastKey()).toBe("user:7|/api/account/orders?page=2");
    await fireEvent.click(older);
    expect(screen.getByRole("button", { name: "Older orders" })).toBeDisabled();
    await fireEvent.click(screen.getByRole("button", { name: "Newer orders" }));
    expect(screen.getByText("Page 2 of 3")).toBeInTheDocument();
});

test("a failed load can be retried", async () => {
    const response = swrvResponse<Paginated<AccountOrder>>(
        undefined,
        new Error("500"),
    );
    mockOrders(response);
    renderOrders();

    expect(screen.getByRole("alert")).toHaveTextContent(
        "Couldn't load your orders.",
    );
    await fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(response.mutate).toHaveBeenCalled();
});
