import type { RouteRecordRaw } from "vue-router";

import Index from "../pages/Index.vue";

const routes: RouteRecordRaw[] = [
    { path: "/", component: Index },
    { path: "/products", component: () => import("../pages/Products.vue") },
    {
        name: "single.product",
        path: "/product/:slug",
        component: () => import("../components/Products/SingleProduct.vue"),
    },
    { path: "/checkout", component: () => import("../pages/Checkout.vue") },
    { path: "/categories", component: () => import("../pages/Categories.vue") },
    { path: "/success", component: () => import("../pages/Success.vue") },
    {
        path: "/:pathMatch(.*)*",
        component: () => import("../pages/NotFound.vue"),
    },
];

export default routes;
