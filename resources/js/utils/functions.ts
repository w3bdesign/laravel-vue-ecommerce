const locale = (): string =>
    import.meta.env.VITE_CASHIER_CURRENCY_LOCALE || "en-US";
const currency = (): string => import.meta.env.VITE_CASHIER_CURRENCY || "USD";

const NUMBER_PARTS: ReadonlySet<Intl.NumberFormatPartTypes> = new Set([
    "integer",
    "group",
    "decimal",
    "fraction",
]);

const formatter = (): Intl.NumberFormat =>
    new Intl.NumberFormat(locale(), {
        style: "currency",
        currency: currency(),
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    });

export const formatPrice = (amount: number | string): string =>
    formatter().format(Number(amount));

/**
 * Split a price into its number and currency symbol so a shelf tag can set the
 * numerals large and the symbol small, in whatever order the locale uses.
 */
export interface PriceParts {
    number: string;
    symbol: string;
    currencyFirst: boolean;
}

export const formatPriceParts = (amount: number | string): PriceParts => {
    const parts = formatter().formatToParts(Number(amount));
    const number = parts
        .filter((part) => NUMBER_PARTS.has(part.type))
        .map((part) => part.value)
        .join("");
    const symbol = parts.find((part) => part.type === "currency")?.value ?? "";
    const currencyFirst =
        parts.findIndex((part) => part.type === "currency") <
        parts.findIndex((part) => part.type === "integer");

    return { number, symbol, currencyFirst };
};

export default formatPrice;

/** A calendar date in the shop's locale, e.g. "8. des. 2026". */
export const formatDate = (iso: string): string =>
    new Intl.DateTimeFormat(locale(), { dateStyle: "medium" }).format(
        new Date(iso),
    );
