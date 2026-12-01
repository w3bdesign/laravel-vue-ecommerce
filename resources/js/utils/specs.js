/** Ordered labels for the full spec sheet; unknown keys follow in API order. */
const specLabels = {
    display: "Display",
    processor: "Processor",
    memory: "Memory",
    storage: "Storage",
    graphics: "Graphics",
    battery: "Battery",
    weight: "Weight",
};

export const specSheet = (specs = {}) =>
    Object.entries(specs ?? {})
        .sort(([a], [b]) => {
            const order = Object.keys(specLabels);
            const rank = (key) =>
                order.includes(key) ? order.indexOf(key) : order.length;
            return rank(a) - rank(b);
        })
        .map(([key, value]) => ({
            key,
            label:
                specLabels[key] ??
                key.charAt(0).toUpperCase() + key.slice(1).replaceAll("_", " "),
            value,
        }));

/** The three lines a shelf tag has room for. */
export const specSummary = (specs) => {
    if (!specs) {
        return [];
    }

    return [
        specs.processor,
        [specs.memory, specs.storage].filter(Boolean).join(" · "),
        specs.display,
    ].filter(Boolean);
};
