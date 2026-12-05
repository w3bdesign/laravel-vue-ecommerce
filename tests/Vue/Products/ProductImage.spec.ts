import "@testing-library/jest-dom/vitest";
import { fireEvent, render, screen } from "@testing-library/vue";

import ProductImage from "../../../resources/js/components/Products/ProductImage.vue";

const fallback = /product-image\.jpg$/;

test("lazy-loads the given image", () => {
    render(ProductImage, { props: { src: "/a.jpg", alt: "Aurora" } });

    const img = screen.getByRole("img", { name: "Aurora" });
    expect(img).toHaveAttribute("src", "/a.jpg");
    expect(img).toHaveAttribute("loading", "lazy");
    expect(img).not.toHaveAttribute("fetchpriority");
});

test("covers its box by default and can contain the whole photo", async () => {
    const { rerender } = render(ProductImage, {
        props: { src: "/a.jpg", alt: "A" },
    });
    expect(screen.getByRole("img")).toHaveClass("object-cover");

    await rerender({ src: "/a.jpg", alt: "A", fit: "contain" });
    expect(screen.getByRole("img")).toHaveClass("object-contain");
    expect(screen.getByRole("img")).not.toHaveClass("object-cover");
});

test("loads eagerly with high priority when eager", () => {
    render(ProductImage, { props: { src: "/a.jpg", alt: "A", eager: true } });

    const img = screen.getByRole("img");
    expect(img).toHaveAttribute("loading", "eager");
    expect(img).toHaveAttribute("fetchpriority", "high");
});

test("uses the fallback image when no src is given", () => {
    const { container } = render(ProductImage, { props: { src: null } });

    expect(container.querySelector("img")?.getAttribute("src")).toMatch(
        fallback,
    );
});

test("swaps to the fallback once when the image fails to load", async () => {
    render(ProductImage, { props: { src: "/broken.jpg", alt: "A" } });
    const img = screen.getByRole("img");

    await fireEvent.error(img);
    expect(img.getAttribute("src")).toMatch(fallback);

    await fireEvent.error(img);
    expect(img.getAttribute("src")).toMatch(fallback);
});

test("follows src changes, falling back on an empty src", async () => {
    const { rerender } = render(ProductImage, {
        props: { src: "/a.jpg", alt: "A" },
    });

    await rerender({ src: "/b.jpg", alt: "A" });
    expect(screen.getByRole("img")).toHaveAttribute("src", "/b.jpg");

    await rerender({ src: "", alt: "A" });
    expect(screen.getByRole("img").getAttribute("src")).toMatch(fallback);
});
