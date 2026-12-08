import { loadStripe, type Stripe } from "@stripe/stripe-js";

vi.mock("@stripe/stripe-js", () => ({ loadStripe: vi.fn() }));

// A fresh module per test, so the cached instance doesn't leak between them.
const freshGetStripe = async () => {
    vi.resetModules();
    const module = await import("../../../resources/js/utils/stripe");
    return module.getStripe;
};

afterEach(() => {
    vi.clearAllMocks();
});

test("creates one Stripe instance for the whole page", async () => {
    const stripe = { elements: vi.fn() } as Pick<Stripe, "elements">;
    vi.mocked(loadStripe).mockResolvedValue(stripe as Stripe);
    const getStripe = await freshGetStripe();

    await expect(getStripe()).resolves.toBe(stripe);
    await expect(getStripe()).resolves.toBe(stripe);

    expect(loadStripe).toHaveBeenCalledOnce();
});

test("retries after a failed load instead of caching the failure", async () => {
    const stripe = { elements: vi.fn() } as Pick<Stripe, "elements">;
    vi.mocked(loadStripe)
        .mockRejectedValueOnce(new Error("offline"))
        .mockResolvedValueOnce(stripe as Stripe);
    const getStripe = await freshGetStripe();

    await expect(getStripe()).rejects.toThrow("offline");
    await expect(getStripe()).resolves.toBe(stripe);

    expect(loadStripe).toHaveBeenCalledTimes(2);
});
