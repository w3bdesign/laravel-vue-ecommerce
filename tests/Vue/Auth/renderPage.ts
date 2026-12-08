import { render } from "@testing-library/vue";
import { createPinia, setActivePinia } from "pinia";
import { createMemoryHistory, createRouter, type Router } from "vue-router";
import { plugin as formKit, defaultConfig } from "@formkit/vue";
import type { Component } from "vue";

const Blank = { template: "<div />" };

/** Mount an auth page on a real router and FormKit, at `path`. */
export const renderPage = async (
    page: Component,
    path: string,
    pattern = path.split("?")[0] ?? path,
): Promise<{ router: Router } & ReturnType<typeof render>> => {
    setActivePinia(createPinia());
    const router = createRouter({
        history: createMemoryHistory(),
        routes: [
            { path: "/", component: Blank },
            { path: "/checkout", component: Blank },
            { path: "/products", component: Blank },
            { path: "/account", component: Blank },
            { path: "/login", component: Blank },
            { path: "/register", component: Blank },
            { path: "/forgot-password", component: Blank },
            {
                name: "single.product",
                path: "/product/:slug",
                component: Blank,
            },
            { path: pattern, component: page },
        ],
    });
    await router.push(path);
    await router.isReady();

    const view = render(page, {
        global: { plugins: [router, [formKit, defaultConfig()]] },
    });
    return { router, ...view };
};
