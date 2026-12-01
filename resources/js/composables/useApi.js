import useSWRV from "swrv";

const fetcher = async (url) => {
    const response = await fetch(url, {
        headers: { Accept: "application/json" },
    });

    if (!response.ok) {
        throw new Error(`Request failed with status ${response.status}`);
    }

    return response.json();
};

const query = (params = {}) => {
    const search = new URLSearchParams(
        Object.entries(params).filter(([, value]) => value),
    ).toString();

    return search ? `?${search}` : "";
};

/** Products, optionally filtered by `q` (search) and/or `category` (slug). Pass a getter for reactive params. */
export const useProducts = (params = () => ({})) =>
    useSWRV(() => {
        const resolved = typeof params === "function" ? params() : params;
        return resolved === null ? null : `/api/products${query(resolved)}`;
    }, fetcher);

export const useProduct = (slug) =>
    useSWRV(
        () => (slug() ? `/api/product/${encodeURIComponent(slug())}` : null),
        fetcher,
    );

export const useCategories = () => useSWRV("/api/categories", fetcher);
