const locale = () => import.meta.env.VITE_CASHIER_CURRENCY_LOCALE || "en-US";
const currency = () => import.meta.env.VITE_CASHIER_CURRENCY || "USD";

const formatter = () =>
    new Intl.NumberFormat(locale(), {
        style: "currency",
        currency: currency(),
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    });

export const formatPrice = (amount) => formatter().format(Number(amount));

/**
 * Split a price into its number and currency symbol so a shelf tag can set the
 * numerals large and the symbol small, in whatever order the locale uses.
 */
export const formatPriceParts = (amount) => {
    const parts = formatter().formatToParts(Number(amount));
    const number = parts
        .filter((part) =>
            ["integer", "group", "decimal", "fraction"].includes(part.type),
        )
        .map((part) => part.value)
        .join("");
    const symbol = parts.find((part) => part.type === "currency")?.value ?? "";
    const currencyFirst =
        parts.findIndex((part) => part.type === "currency") <
        parts.findIndex((part) => part.type === "integer");

    return { number, symbol, currencyFirst };
};

export default formatPrice;
