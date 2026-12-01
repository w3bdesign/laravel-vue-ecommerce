import {
    formatPrice,
    formatPriceParts,
} from "../../../resources/js/utils/functions";
import { specSheet, specSummary } from "../../../resources/js/utils/specs";

test("price parts recombine to the formatted price", () => {
    const { number, symbol } = formatPriceParts(12990);

    expect(formatPrice(12990)).toContain(number);
    expect(formatPrice(12990)).toContain(symbol);
});

test("spec summary picks three tag lines and skips blanks", () => {
    expect(
        specSummary({
            processor: "8-core",
            memory: "16 GB",
            storage: "512 GB",
            display: "13 inch",
        }),
    ).toEqual(["8-core", "16 GB · 512 GB", "13 inch"]);
    expect(specSummary({ memory: "8 GB" })).toEqual(["8 GB"]);
    expect(specSummary(null)).toEqual([]);
});

test("spec sheet orders known keys and labels unknown ones", () => {
    const rows = specSheet({
        weight: "1 kg",
        ports: "2 x USB-C",
        display: "13 inch",
    });

    expect(rows.map((row) => row.label)).toEqual([
        "Display",
        "Weight",
        "Ports",
    ]);
});
