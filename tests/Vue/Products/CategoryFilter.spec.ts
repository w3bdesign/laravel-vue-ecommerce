import "@testing-library/jest-dom/vitest";
import { render, screen } from "@testing-library/vue";

import CategoryFilter from "../../../resources/js/components/Products/CategoryFilter.vue";
import { categories, makeRouter } from "./fixtures";

const renderFilter = async (
    props: InstanceType<typeof CategoryFilter>["$props"] = {},
) => {
    const router = makeRouter();
    await router.push("/products");
    await router.isReady();
    return render(CategoryFilter, { props, global: { plugins: [router] } });
};

test("marks All as current when no aisle is active", async () => {
    await renderFilter({ categories });

    const all = screen.getByRole("link", { name: "All" });
    expect(all).toHaveAttribute("aria-current", "page");
    expect(all).toHaveAttribute("href", "/products");
    expect(
        screen.getByRole("link", { name: /Ultrabooks/ }),
    ).not.toHaveAttribute("aria-current");
});

test("links each aisle with its count and keeps the other query params", async () => {
    await renderFilter({
        categories,
        active: "everyday",
        query: { sort: "price-asc" },
    });

    const everyday = screen.getByRole("link", { name: /Everyday/ });
    expect(everyday).toHaveAttribute("aria-current", "page");
    expect(everyday).toHaveTextContent("3");
    expect(everyday).toHaveAttribute(
        "href",
        "/products?sort=price-asc&category=everyday",
    );
    expect(screen.getByRole("link", { name: "All" })).toHaveAttribute(
        "href",
        "/products?sort=price-asc",
    );
    expect(screen.getByRole("link", { name: "All" })).not.toHaveAttribute(
        "aria-current",
    );
});

test("renders only the All chip without categories", async () => {
    await renderFilter();

    expect(screen.getAllByRole("link")).toHaveLength(1);
});
