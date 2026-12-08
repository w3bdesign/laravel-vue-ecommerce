import type { NavigationGuard } from "vue-router";

import { useAuth } from "../store/useAuth";

/** Keeps signed-out visitors off account pages and customers off sign-in pages. */
export const authGuard: NavigationGuard = async (to) => {
    if (!to.meta.auth && !to.meta.guest) {
        return true;
    }

    const auth = useAuth();
    const user = await auth.ensureLoaded().catch(() => null);

    if (to.meta.auth && !user) {
        return { path: "/login", query: { redirect: to.fullPath } };
    }
    if (to.meta.guest && user) {
        return { path: "/account" };
    }
    return true;
};
