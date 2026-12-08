import { toValue, type MaybeRefOrGetter } from "vue";
import useSWRV from "swrv";

import type { AccountOrder, Category, Paginated, Product } from "../types/api";

export interface ProductQuery {
    q?: string;
    category?: string;
}

const fetcher = async <T>(url: string): Promise<T> => {
    const response = await fetch(url, {
        headers: { Accept: "application/json" },
    });

    if (!response.ok) {
        throw new Error(`Request failed with status ${response.status}`);
    }

    // Trust boundary: the body is untyped JSON. `T` mirrors the Laravel API
    // resources (see types/api.ts), which the Feature tests pin down.
    const body: unknown = await response.json();
    return body as T;
};

const query = (params: ProductQuery = {}): string => {
    const search = new URLSearchParams(
        Object.entries(params).filter((entry): entry is [string, string] =>
            Boolean(entry[1]),
        ),
    ).toString();

    return search ? `?${search}` : "";
};

/** Products, optionally filtered by `q` (search) and/or `category` (slug). Pass a getter for reactive params; `null` skips the fetch. */
export const useProducts = (
    params: MaybeRefOrGetter<ProductQuery | null> = () => ({}),
) =>
    useSWRV<Product[], Error>(() => {
        const resolved = toValue(params);
        return resolved === null ? null : `/api/products${query(resolved)}`;
    }, fetcher);

export const useProduct = (slug: () => string | null | undefined) =>
    useSWRV<Product, Error>(() => {
        const value = slug();
        return value ? `/api/product/${encodeURIComponent(value)}` : null;
    }, fetcher);

export const useCategories = () =>
    useSWRV<Category[], Error>("/api/categories", fetcher);

/**
 * The signed-in customer's orders, newest first. The user id leads the cache
 * key so one customer's cached orders can never be shown to the next person
 * who signs in on the same tab; it is stripped before the request.
 */
export const useAccountOrders = (
    userId: () => number | null | undefined,
    page: () => number = () => 1,
) =>
    useSWRV<Paginated<AccountOrder>, Error>(
        () => {
            const id = userId();
            return id ? `user:${id}|/api/account/orders?page=${page()}` : null;
        },
        (key: string) =>
            fetcher<Paginated<AccountOrder>>(key.slice(key.indexOf("|") + 1)),
    );
