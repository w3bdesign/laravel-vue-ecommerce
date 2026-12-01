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

describe("currency formatting", () => {
    afterEach(() => {
        vi.unstubAllEnvs();
        vi.restoreAllMocks();
    });

    test("falls back to USD in en-US with the symbol first", () => {
        vi.stubEnv("VITE_CASHIER_CURRENCY", "");
        vi.stubEnv("VITE_CASHIER_CURRENCY_LOCALE", "");

        expect(formatPrice(1299)).toBe("$1,299");
        expect(formatPrice("1299.6")).toBe("$1,300");
        expect(formatPriceParts(1299)).toEqual({
            number: "1,299",
            symbol: "$",
            currencyFirst: true,
        });
    });

    test("uses the configured currency and locale order", () => {
        vi.stubEnv("VITE_CASHIER_CURRENCY", "NOK");
        vi.stubEnv("VITE_CASHIER_CURRENCY_LOCALE", "nb-NO");

        const parts = formatPriceParts(12990);

        expect(parts.number.replace(/\s/g, " ")).toBe("12 990");
        expect(parts.symbol).toBe("kr");
        expect(parts.currencyFirst).toBe(false);
    });

    test("returns an empty symbol when the locale prints none", () => {
        vi.spyOn(Intl.NumberFormat.prototype, "formatToParts").mockReturnValue([
            { type: "integer", value: "5" },
        ]);

        expect(formatPriceParts(5)).toMatchObject({ number: "5", symbol: "" });
    });
});

test("spec sheet handles empty input and formats snake_case keys", () => {
    expect(specSheet()).toEqual([]);
    expect(specSheet(null)).toEqual([]);
    expect(specSheet({ usb_ports: "3", memory: "16 GB" })).toEqual([
        { key: "memory", label: "Memory", value: "16 GB" },
        { key: "usb_ports", label: "Usb ports", value: "3" },
    ]);
});
