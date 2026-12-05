import "@testing-library/jest-dom/vitest";
import { fireEvent, render, screen, within } from "@testing-library/vue";

import ProductCarousel from "../../../resources/js/components/Index/ProductCarousel.vue";
import formatPrice from "../../../resources/js/utils/functions";
import { makeRouter, products } from "../Products/fixtures";

const WIDTH = 1000;

const renderCarousel = async (list = products) => {
    const router = makeRouter();
    await router.push("/");
    await router.isReady();
    const view = render(ProductCarousel, {
        props: { products: list },
        global: { plugins: [router] },
    });
    const track = document.getElementById("hero-carousel");
    if (!track) throw new Error("carousel track not rendered");
    Object.defineProperty(track, "clientWidth", {
        value: WIDTH,
        configurable: true,
    });
    const scrollTo = vi.fn();
    track.scrollTo = scrollTo;
    return { ...view, track, scrollTo };
};

const current = () =>
    screen
        .getAllByRole("button", { name: /^Show slide/ })
        .find((dot) => dot.getAttribute("aria-current") === "true")
        ?.getAttribute("aria-label");

const mockReducedMotion = (reduce: boolean) =>
    vi.stubGlobal(
        "matchMedia",
        vi.fn((query: string) => ({
            matches: reduce && query.includes("reduce"),
            media: query,
        })),
    );

afterEach(() => {
    vi.unstubAllGlobals();
});

test("renders one equal slide per product with its name and price", async () => {
    await renderCarousel();

    const slides = within(
        screen.getByRole("region", { name: "Featured laptops" }),
    ).getAllByRole("article");
    expect(slides).toHaveLength(3);
    expect(slides[0]).toHaveAttribute("aria-label", "1 of 3");
    expect(
        within(slides[0]!).getByRole("heading", { level: 2 }),
    ).toHaveTextContent("Aurora Air 13");
    expect(
        within(slides[1]!).getByText(formatPrice(4990).replace(/\s/g, " ")),
    ).toBeInTheDocument();
    expect(within(slides[2]!).getByRole("link")).toHaveAttribute(
        "href",
        "/product/kestrel-pro-14",
    );
});

test("next and previous scroll by one slide and wrap around", async () => {
    mockReducedMotion(false);
    const { scrollTo } = await renderCarousel();
    expect(current()).toBe("Show slide 1: Aurora Air 13");

    await fireEvent.click(screen.getByRole("button", { name: "Next laptop" }));
    expect(scrollTo).toHaveBeenLastCalledWith({
        left: WIDTH,
        behavior: "smooth",
    });
    expect(current()).toBe("Show slide 2: Pebble Chromebook 14");

    await fireEvent.click(
        screen.getByRole("button", { name: "Previous laptop" }),
    );
    await fireEvent.click(
        screen.getByRole("button", { name: "Previous laptop" }),
    );
    expect(scrollTo).toHaveBeenLastCalledWith({
        left: 2 * WIDTH,
        behavior: "smooth",
    });
    expect(current()).toBe("Show slide 3: Kestrel Pro 14");

    await fireEvent.click(screen.getByRole("button", { name: "Next laptop" }));
    expect(scrollTo).toHaveBeenLastCalledWith({ left: 0, behavior: "smooth" });
});

test("dots jump to a slide and the counter follows", async () => {
    const { scrollTo } = await renderCarousel();

    await fireEvent.click(
        screen.getByRole("button", { name: "Show slide 3: Kestrel Pro 14" }),
    );

    expect(scrollTo).toHaveBeenLastCalledWith(
        expect.objectContaining({ left: 2 * WIDTH }),
    );
    expect(current()).toBe("Show slide 3: Kestrel Pro 14");
    expect(screen.getByText("3 / 3")).toBeInTheDocument();
});

test("arrow keys on the track move between slides", async () => {
    const { track, scrollTo } = await renderCarousel();

    await fireEvent.keyDown(track, { key: "ArrowRight" });
    expect(scrollTo).toHaveBeenLastCalledWith(
        expect.objectContaining({ left: WIDTH }),
    );

    await fireEvent.keyDown(track, { key: "ArrowLeft" });
    expect(scrollTo).toHaveBeenLastCalledWith(
        expect.objectContaining({ left: 0 }),
    );
});

test("jumps without smooth scrolling when reduced motion is preferred", async () => {
    mockReducedMotion(true);
    const { scrollTo } = await renderCarousel();

    await fireEvent.click(screen.getByRole("button", { name: "Next laptop" }));

    expect(scrollTo).toHaveBeenLastCalledWith({
        left: WIDTH,
        behavior: "auto",
    });
});

test("syncs the active dot with swipes and native scrolling", async () => {
    const { track } = await renderCarousel();

    track.scrollLeft = 1.6 * WIDTH;
    await fireEvent.scroll(track);
    expect(current()).toBe("Show slide 3: Kestrel Pro 14");

    track.scrollLeft = 9 * WIDTH;
    await fireEvent.scroll(track);
    expect(current()).toBe("Show slide 3: Kestrel Pro 14");
});

test("ignores scroll events before the track has a width", async () => {
    const { track } = await renderCarousel();
    Object.defineProperty(track, "clientWidth", { value: 0 });

    track.scrollLeft = 500;
    await fireEvent.scroll(track);

    expect(current()).toBe("Show slide 1: Aurora Air 13");
});

test("hides the controls and the track tab stop for a single product", async () => {
    const { track } = await renderCarousel(products.slice(0, 1));

    expect(screen.queryByRole("button", { name: "Next laptop" })).toBeNull();
    expect(track).not.toHaveAttribute("tabindex");
    expect(track).not.toHaveAttribute("aria-label");
});

test("mid-animation scroll events don't pull back a programmatic move", async () => {
    vi.useFakeTimers();
    const { track, scrollTo } = await renderCarousel();
    const next = screen.getByRole("button", { name: "Next laptop" });

    await fireEvent.click(next);
    // Smooth scroll toward slide 2 is under way, still nearer slide 1.
    track.scrollLeft = 0.3 * WIDTH;
    await fireEvent.scroll(track);
    expect(current()).toBe("Show slide 2: Pebble Chromebook 14");

    // A second press continues from the target, not the in-between position.
    await fireEvent.click(next);
    expect(scrollTo).toHaveBeenLastCalledWith(
        expect.objectContaining({ left: 2 * WIDTH }),
    );

    // Arriving releases the lock, so later swipes are tracked again.
    track.scrollLeft = 2 * WIDTH;
    await fireEvent.scroll(track);
    track.scrollLeft = 1 * WIDTH;
    await fireEvent.scroll(track);
    expect(current()).toBe("Show slide 2: Pebble Chromebook 14");
    vi.useRealTimers();
});

test("scrollend and the timeout fallback both resume scroll tracking", async () => {
    vi.useFakeTimers();
    const { track } = await renderCarousel();

    await fireEvent.click(screen.getByRole("button", { name: "Next laptop" }));
    track.scrollLeft = 2 * WIDTH;
    await fireEvent(track, new Event("scrollend"));
    expect(current()).toBe("Show slide 3: Kestrel Pro 14");

    await fireEvent.click(screen.getByRole("button", { name: "Next laptop" }));
    vi.advanceTimersByTime(1000);
    track.scrollLeft = 1 * WIDTH;
    await fireEvent.scroll(track);
    expect(current()).toBe("Show slide 2: Pebble Chromebook 14");
    vi.useRealTimers();
});

test("only the visible slide's link is a tab stop", async () => {
    await renderCarousel();
    const links = () =>
        within(screen.getByRole("region", { name: "Featured laptops" }))
            .getAllByRole("link")
            .map((link) => link.getAttribute("tabindex"));

    expect(links()).toEqual([null, "-1", "-1"]);
    await fireEvent.click(screen.getByRole("button", { name: "Next laptop" }));
    expect(links()).toEqual(["-1", null, "-1"]);
});

test("clamps the active slide when the product list shrinks", async () => {
    const { rerender } = await renderCarousel();
    await fireEvent.click(
        screen.getByRole("button", { name: "Show slide 3: Kestrel Pro 14" }),
    );

    await rerender({ products: products.slice(0, 2) });

    expect(current()).toBe("Show slide 2: Pebble Chromebook 14");
    expect(screen.getByText("2 / 2")).toBeInTheDocument();
});

test("arrow keys on an empty track do nothing", async () => {
    const { track, scrollTo } = await renderCarousel([]);

    await fireEvent.keyDown(track, { key: "ArrowRight" });

    expect(scrollTo).not.toHaveBeenCalled();
    expect(within(track).queryAllByRole("article")).toHaveLength(0);
});
