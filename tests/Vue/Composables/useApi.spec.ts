import { ref } from "vue";
import useSWRV from "swrv";

import {
    useAccountOrders,
    useCategories,
    useProduct,
    useProducts,
    type ProductQuery,
} from "../../../resources/js/composables/useApi";
import { swrvResponse } from "../helpers";

vi.mock("swrv", () => ({ default: vi.fn() }));

type Fetcher = (url: string) => Promise<unknown>;

/** The key and fetcher handed to the most recent useSWRV call. */
const lastCall = () => {
    const call = vi.mocked(useSWRV).mock.lastCall;
    if (!call) {
        throw new Error("useSWRV was not called");
    }
    const [key, fetcher] = call;
    const resolveKey = (): string | null => {
        const value = typeof key === "function" ? key() : key;
        return typeof value === "string" ? value : null;
    };
    if (typeof fetcher !== "function") {
        throw new Error("useSWRV was called without a fetcher");
    }
    return { resolveKey, fetcher: fetcher as Fetcher };
};

beforeEach(() => {
    vi.mocked(useSWRV<unknown, Error>).mockReturnValue(
        swrvResponse<unknown>(undefined),
    );
});

afterEach(() => {
    vi.unstubAllGlobals();
});

describe("useProducts", () => {
    test("fetches all products by default", () => {
        useProducts();

        expect(lastCall().resolveKey()).toBe("/api/products");
    });

    test("adds only the filters that have a value", () => {
        useProducts({ q: "air", category: "" });
        expect(lastCall().resolveKey()).toBe("/api/products?q=air");

        useProducts(() => ({ q: "pro 14", category: "creator" }));
        expect(lastCall().resolveKey()).toBe(
            "/api/products?q=pro+14&category=creator",
        );
    });

    test("follows a reactive query and skips the fetch for null", () => {
        const params = ref<ProductQuery | null>(null);
        useProducts(params);
        const { resolveKey } = lastCall();

        expect(resolveKey()).toBeNull();

        params.value = { category: "gaming" };
        expect(resolveKey()).toBe("/api/products?category=gaming");
    });
});

describe("useProduct", () => {
    test("encodes the slug and skips empty slugs", () => {
        let slug: string | null | undefined = "kestrel pro/14";
        useProduct(() => slug);
        const { resolveKey } = lastCall();

        expect(resolveKey()).toBe("/api/product/kestrel%20pro%2F14");

        slug = "";
        expect(resolveKey()).toBeNull();
        slug = undefined;
        expect(resolveKey()).toBeNull();
    });
});

describe("fetcher", () => {
    test("requests JSON and returns the parsed body", async () => {
        const fetchMock = vi.fn(() =>
            Promise.resolve(Response.json([{ id: 1, name: "Creator" }])),
        );
        vi.stubGlobal("fetch", fetchMock);

        useCategories();
        const { resolveKey, fetcher } = lastCall();

        expect(resolveKey()).toBe("/api/categories");
        await expect(fetcher("/api/categories")).resolves.toEqual([
            { id: 1, name: "Creator" },
        ]);
        expect(fetchMock).toHaveBeenCalledWith("/api/categories", {
            headers: { Accept: "application/json" },
        });
    });

    test("throws with the status for a failed response", async () => {
        vi.stubGlobal(
            "fetch",
            vi.fn(() =>
                Promise.resolve(new Response("Not found", { status: 404 })),
            ),
        );

        useProduct(() => "missing");

        await expect(
            lastCall().fetcher("/api/product/missing"),
        ).rejects.toThrow("Request failed with status 404");
    });
});

describe("useAccountOrders", () => {
    test("waits for a signed-in customer", () => {
        useAccountOrders(() => null);

        expect(lastCall().resolveKey()).toBeNull();
    });

    test("defaults to the first page", () => {
        useAccountOrders(() => 3);

        expect(lastCall().resolveKey()).toBe(
            "user:3|/api/account/orders?page=1",
        );
    });
});
