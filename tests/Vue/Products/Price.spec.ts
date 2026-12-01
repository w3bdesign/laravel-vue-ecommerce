import "@testing-library/jest-dom/vitest";
import { render } from "@testing-library/vue";

import Price from "../../../resources/js/components/Products/Price.vue";
import { formatPrice } from "../../../resources/js/utils/functions";

afterEach(() => vi.unstubAllEnvs());

const visual = (container: Element) =>
    container.querySelector('[aria-hidden="true"]');

test("puts the symbol first for a currency-first locale", () => {
    vi.stubEnv("VITE_CASHIER_CURRENCY_LOCALE", "en-US");
    vi.stubEnv("VITE_CASHIER_CURRENCY", "USD");

    const { container, getByText } = render(Price, { props: { value: 1299 } });

    expect(getByText(formatPrice(1299))).toHaveClass("sr-only");
    expect(visual(container)).toHaveClass("flex-row-reverse");
    expect(getByText("1,299")).toHaveClass("text-[2rem]");
    expect(getByText("$")).toHaveClass("text-base");
});

test("puts the symbol last for a currency-last locale", () => {
    vi.stubEnv("VITE_CASHIER_CURRENCY_LOCALE", "nb-NO");
    vi.stubEnv("VITE_CASHIER_CURRENCY", "NOK");

    const { container, getByText } = render(Price, {
        props: { value: 24990, size: "sm" },
    });

    expect(visual(container)).not.toHaveClass("flex-row-reverse");
    expect(getByText("kr")).toHaveClass("text-xs");
});

test.each([
    ["sm", "text-lg", "text-xs"],
    ["md", "text-[2rem]", "text-base"],
    ["lg", "text-5xl", "text-xl"],
    ["xl", "text-6xl", "text-2xl"],
] as const)("size %s scales number and symbol", (size, number, symbol) => {
    vi.stubEnv("VITE_CASHIER_CURRENCY_LOCALE", "en-US");
    vi.stubEnv("VITE_CASHIER_CURRENCY", "USD");

    const { getByText } = render(Price, { props: { value: 5, size } });

    expect(getByText("5")).toHaveClass(number);
    expect(getByText("$")).toHaveClass(symbol);
});
