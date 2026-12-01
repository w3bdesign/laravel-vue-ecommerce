import "@testing-library/jest-dom/vitest";
import { render, screen } from "@testing-library/vue";
import { createPinia, setActivePinia } from "pinia";

import ShelfTag from "../../../resources/js/components/Products/ShelfTag.vue";
import { useCart } from "../../../resources/js/store/useCart";
import type { Product } from "../../../resources/js/types/api";
import { makeProduct, makeRouter } from "./fixtures";

beforeEach(() => setActivePinia(createPinia()));

const renderTag = async (props: {
    product: Product;
    featured?: boolean;
    photoClass?: string;
    headingLevel?: number;
}) => {
    const router = makeRouter();
    await router.push("/");
    await router.isReady();
    return render(ShelfTag, { props, global: { plugins: [router] } });
};

test("a regular tag shows name link, spec lines, aisle and a lazy photo", async () => {
    const product = makeProduct();
    const { container } = await renderTag({ product });

    const heading = screen.getByRole("heading", {
        level: 3,
        name: product.name,
    });
    expect(heading).toHaveClass("text-lg");
    expect(screen.getByRole("link", { name: product.name })).toHaveAttribute(
        "href",
        `/product/${product.slug}`,
    );
    expect(screen.getByRole("list")).toHaveTextContent("8-core");
    expect(screen.getByText("Ultrabooks")).toBeInTheDocument();
    expect(container.querySelector("a[aria-hidden]")).toHaveClass("aspect-4/3");
    expect(container.querySelector("img")).toHaveAttribute("loading", "lazy");
    expect(container.querySelector('[dusk="in-cart"]')).toBeNull();
});

test("a featured tag is larger, eager and uses the given heading and photo class", async () => {
    const product = makeProduct();
    const { container } = await renderTag({
        product,
        featured: true,
        headingLevel: 2,
        photoClass: "h-40",
    });

    expect(
        screen.getByRole("heading", { level: 2, name: product.name }),
    ).toHaveClass("text-2xl");
    expect(container.querySelector("a[aria-hidden]")).toHaveClass("h-40");
    expect(container.querySelector("img")).toHaveAttribute("loading", "eager");
    expect(screen.getByRole("button", { name: /add to cart/i })).toHaveClass(
        "w-full",
    );
});

test("omits specs and aisle when the product has neither", async () => {
    await renderTag({
        product: makeProduct({ specs: {}, categories: undefined }),
    });

    expect(screen.queryByRole("list")).toBeNull();
    expect(screen.queryByText("Ultrabooks")).toBeNull();
});

test("stamps the quantity already in the cart", async () => {
    const product = makeProduct();
    useCart().addToCart({ item: product });
    useCart().addToCart({ item: product });

    const { container } = await renderTag({ product });

    expect(container.querySelector('[dusk="in-cart"]')).toHaveTextContent(
        "In cart×2",
    );
});
