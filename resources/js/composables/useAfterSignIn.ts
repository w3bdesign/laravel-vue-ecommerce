import { useRoute, useRouter } from "vue-router";

import { resolveRedirect } from "../utils/http";

/**
 * Continue to wherever the visitor was headed before signing in (the
 * `?redirect=` the route guard or server added), defaulting to /account.
 */
export const useAfterSignIn = () => {
    const route = useRoute();
    const router = useRouter();

    return async (fallback = "/account"): Promise<void> => {
        const target = resolveRedirect(route.query.redirect, fallback);

        if ("server" in target) {
            window.location.assign(target.server);
            return;
        }
        await router.replace(target.spa);
    };
};
