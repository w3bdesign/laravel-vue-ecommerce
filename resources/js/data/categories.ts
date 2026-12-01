import type { Category, Product } from "../types/api";

const lines: Record<string, string> = {
    ultrabooks: "var(--color-line-ultrabooks)",
    creator: "var(--color-line-creator)",
    gaming: "var(--color-line-gaming)",
    business: "var(--color-line-business)",
    everyday: "var(--color-line-everyday)",
};

/** The colour strip a category prints along the top of its shelf tags. */
export const lineColor = (slug: string | null | undefined): string =>
    (slug ? lines[slug] : undefined) ?? "var(--color-ink-faint)";

export const primaryCategory = (
    product: Pick<Product, "categories"> | null | undefined,
): Category | null => product?.categories?.[0] ?? null;
