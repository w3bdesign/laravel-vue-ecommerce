const lines = {
    ultrabooks: "var(--color-line-ultrabooks)",
    creator: "var(--color-line-creator)",
    gaming: "var(--color-line-gaming)",
    business: "var(--color-line-business)",
    everyday: "var(--color-line-everyday)",
};

/** The colour strip a category prints along the top of its shelf tags. */
export const lineColor = (slug) => lines[slug] ?? "var(--color-ink-faint)";

export const primaryCategory = (product) => product?.categories?.[0] ?? null;
