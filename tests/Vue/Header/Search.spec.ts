import "@testing-library/jest-dom/vitest";
import { fireEvent, render, screen } from "@testing-library/vue";
import useSWRV from "swrv";

import Search from "../../../resources/js/components/Header/Search.vue";
import type { Product } from "../../../resources/js/types/api";
import { swrvResponse } from "../helpers";
import { makeRouter } from "./testRouter";

vi.mock("swrv", () => ({ default: vi.fn() }));

const product = (id: number, name: string, slug: string): Product => ({
    id,
    name,
    slug,
    price: 19990,
    imageUrl: `/images/products/${slug}.jpg`,
    description: "",
    specs: {},
    categories: [{ id: 1, name: "Everyday", slug: "everyday" }],
});

const products = [
    product(1, "Kestrel Pro 14", "kestrel-pro-14"),
    product(2, "Kestrel Air 13", "kestrel-air-13"),
];

const mockResults = (data: Product[] | undefined) =>
    vi.mocked(useSWRV<Product[], Error>).mockReturnValue(swrvResponse(data));

const renderSearch = async () => {
    const router = makeRouter();
    await router.push("/");
    await router.isReady();
    const push = vi.spyOn(router, "push");
    const view = render(Search, { global: { plugins: [router] } });
    const input = screen.getByRole("combobox", { name: "Search laptops" });
    return { push, input, ...view };
};

const search = async (input: HTMLElement, term: string) => {
    await fireEvent.focus(input);
    await fireEvent.update(input, term);
    await vi.advanceTimersByTimeAsync(200);
};

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

test("shows debounced results with category and price, and the slash hint only when empty", async () => {
    mockResults(products);
    const { input, container } = await renderSearch();

    expect(container.querySelector("kbd")).toBeInTheDocument();
    expect(input).toHaveAttribute("aria-expanded", "false");

    await fireEvent.focus(input);
    await fireEvent.update(input, "  kestrel ");
    expect(container.querySelector("kbd")).toBeNull();
    // Still inside the debounce window.
    expect(screen.queryAllByRole("option")).toHaveLength(0);

    await vi.advanceTimersByTimeAsync(200);

    expect(input).toHaveAttribute("aria-expanded", "true");
    const options = screen.getAllByRole("option");
    expect(options).toHaveLength(2);
    expect(options[0]).toHaveTextContent("Kestrel Pro 14");
    expect(options[0]).toHaveTextContent("Everyday");
});

test("tells the user when nothing matches", async () => {
    mockResults([]);
    const { input } = await renderSearch();

    await search(input, "zzz");

    expect(screen.getByText("No laptops match “zzz”.")).toBeVisible();
});

test("stays closed while results are loading", async () => {
    mockResults(undefined);
    const { input } = await renderSearch();

    await search(input, "kes");

    expect(input).toHaveAttribute("aria-expanded", "false");
});

test("arrow keys wrap through results and Enter opens the active product", async () => {
    mockResults(products);
    const { input, push } = await renderSearch();
    await search(input, "kes");

    await fireEvent.keyDown(input, { key: "Enter" });
    expect(push).not.toHaveBeenCalled();

    await fireEvent.keyDown(input, { key: "ArrowDown" });
    expect(input).toHaveAttribute("aria-activedescendant", "search-option-0");
    await fireEvent.keyDown(input, { key: "ArrowDown" });
    await fireEvent.keyDown(input, { key: "ArrowDown" });
    expect(input).toHaveAttribute("aria-activedescendant", "search-option-0");
    await fireEvent.keyDown(input, { key: "ArrowUp" });
    expect(input).toHaveAttribute("aria-activedescendant", "search-option-1");
    expect(screen.getAllByRole("option")[1]).toHaveAttribute(
        "aria-selected",
        "true",
    );

    await fireEvent.keyDown(input, { key: "Enter" });

    expect(push).toHaveBeenCalledWith({
        name: "single.product",
        params: { slug: "kestrel-air-13" },
    });
    expect(input).toHaveValue("");
    expect(input).toHaveAttribute("aria-expanded", "false");
});

test("arrow keys do nothing without results", async () => {
    mockResults([]);
    const { input } = await renderSearch();
    await search(input, "zzz");

    await fireEvent.keyDown(input, { key: "ArrowDown" });

    expect(input).not.toHaveAttribute("aria-activedescendant");
});

test("hovering highlights and pressing an option opens it", async () => {
    mockResults(products);
    const { input, push } = await renderSearch();
    await search(input, "kes");

    const [first] = screen.getAllByRole("option");
    if (!first) throw new Error("no option");
    await fireEvent.mouseMove(first);
    expect(input).toHaveAttribute("aria-activedescendant", "search-option-0");

    await fireEvent.mouseDown(first);
    expect(push).toHaveBeenCalledWith({
        name: "single.product",
        params: { slug: "kestrel-pro-14" },
    });
});

test("Escape and pointer presses outside close the results", async () => {
    mockResults(products);
    const { input } = await renderSearch();

    await search(input, "kes");
    await fireEvent.keyDown(input, { key: "Escape" });
    expect(input).toHaveAttribute("aria-expanded", "false");

    await fireEvent.focus(input);
    expect(input).toHaveAttribute("aria-expanded", "true");
    await fireEvent.pointerDown(input);
    expect(input).toHaveAttribute("aria-expanded", "true");
    await fireEvent.pointerDown(document.body);
    expect(input).toHaveAttribute("aria-expanded", "false");

    await fireEvent.focus(input);
    document.dispatchEvent(new Event("pointerdown"));
    await Promise.resolve();
    expect(input).toHaveAttribute("aria-expanded", "false");
});

test("the slash key focuses the search unless the user is typing or using a modifier", async () => {
    mockResults(undefined);
    const { input, unmount } = await renderSearch();
    const other = document.createElement("textarea");
    document.body.append(other);

    await fireEvent.keyDown(document, { key: "/", ctrlKey: true });
    await fireEvent.keyDown(document, { key: "/", metaKey: true });
    await fireEvent.keyDown(document, { key: "a" });
    expect(input).not.toHaveFocus();

    other.focus();
    await fireEvent.keyDown(document, { key: "/" });
    expect(other).toHaveFocus();

    other.blur();
    await fireEvent.keyDown(document, { key: "/" });
    expect(input).toHaveFocus();

    other.remove();
    unmount();
});

test("the slash key still works when nothing has focus", async () => {
    mockResults(undefined);
    const { input, unmount } = await renderSearch();
    const activeElement = vi
        .spyOn(document, "activeElement", "get")
        .mockReturnValue(null);

    await fireEvent.keyDown(document, { key: "/" });

    activeElement.mockRestore();
    expect(input).toHaveFocus();
    unmount();
});

test("only queries the API once there is a trimmed search term", async () => {
    mockResults(undefined);
    const { input } = await renderSearch();

    const key = vi.mocked(useSWRV<Product[], Error>).mock.lastCall?.[0];
    if (typeof key !== "function") throw new Error("expected a key getter");
    expect(key()).toBeNull();

    await search(input, " kestrel ");

    expect(key()).toBe("/api/products?q=kestrel");
});
