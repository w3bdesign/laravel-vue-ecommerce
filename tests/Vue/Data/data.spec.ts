import {
    lineColor,
    primaryCategory,
} from "../../../resources/js/data/categories";
import { navLinks, repositoryUrl } from "../../../resources/js/data/navigation";

test("known categories get their line colour, others the neutral one", () => {
    expect(lineColor("gaming")).toBe("var(--color-line-gaming)");
    expect(lineColor("unknown")).toBe("var(--color-ink-faint)");
    expect(lineColor(null)).toBe("var(--color-ink-faint)");
    expect(lineColor(undefined)).toBe("var(--color-ink-faint)");
    expect(lineColor("")).toBe("var(--color-ink-faint)");
});

test("the primary category is the first one, or null", () => {
    const creator = { id: 2, name: "Creator", slug: "creator" };

    expect(
        primaryCategory({
            categories: [creator, { id: 3, name: "Gaming", slug: "gaming" }],
        }),
    ).toEqual(creator);
    expect(primaryCategory({ categories: [] })).toBeNull();
    expect(primaryCategory({})).toBeNull();
    expect(primaryCategory(null)).toBeNull();
});

test("navigation links point at the SPA routes", () => {
    expect(navLinks.map((link) => link.to)).toEqual([
        "/",
        "/products",
        "/categories",
    ]);
    expect(repositoryUrl).toMatch(/^https:\/\/github\.com\//);
});
