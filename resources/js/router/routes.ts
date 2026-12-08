import type { RouteRecordRaw } from "vue-router";

import Index from "../pages/Index.vue";

declare module "vue-router" {
    interface RouteMeta {
        /** Signed-in customers only; others are sent to /login and back. */
        auth?: boolean;
        /** Signed-out visitors only (sign in, register…); customers go to /account. */
        guest?: boolean;
    }
}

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
        path: "/login",
        component: () => import("../pages/auth/Login.vue"),
        meta: { guest: true },
    },
    {
        path: "/register",
        component: () => import("../pages/auth/Register.vue"),
        meta: { guest: true },
    },
    {
        path: "/forgot-password",
        component: () => import("../pages/auth/ForgotPassword.vue"),
        meta: { guest: true },
    },
    {
        path: "/reset-password/:token",
        component: () => import("../pages/auth/ResetPassword.vue"),
        meta: { guest: true },
    },
    {
        path: "/account",
        component: () => import("../pages/Account.vue"),
        meta: { auth: true },
    },
    {
        path: "/:pathMatch(.*)*",
        component: () => import("../pages/NotFound.vue"),
    },
];

export default routes;
