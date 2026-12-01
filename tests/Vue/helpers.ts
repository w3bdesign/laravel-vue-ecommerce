import { shallowRef } from "vue";
import type { IResponse } from "swrv/dist/types";

/** A complete SWRV response for `vi.mocked(useSWRV).mockReturnValue(...)`. */
export const swrvResponse = <T>(
    data: T | undefined,
    error?: Error,
): IResponse<T, Error> => ({
    data: shallowRef(data),
    error: shallowRef(error),
    isValidating: shallowRef(false),
    isLoading: shallowRef(false),
    mutate: vi.fn(() => Promise.resolve()),
});

/** Stand-in for <router-link> in components rendered without a router. */
export const RouterLink = {
    props: ["to"],
    template: "<a href='#'><slot /></a>",
};
