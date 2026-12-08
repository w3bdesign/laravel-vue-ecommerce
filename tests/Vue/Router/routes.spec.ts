import { createMemoryHistory, createRouter } from "vue-router";

import router from "../../../resources/js/router";
import routes from "../../../resources/js/router/routes";

const memoryRouter = () =>
    createRouter({ history: createMemoryHistory(), routes });

test.each([
    ["/", "/"],
    ["/products", "/products"],
    ["/product/kestrel-pro-14", "/product/:slug"],
    ["/checkout", "/checkout"],
    ["/categories", "/categories"],
    ["/success", "/success"],
    ["/login", "/login"],
    ["/register", "/register"],
    ["/forgot-password", "/forgot-password"],
    ["/reset-password/abc123", "/reset-password/:token"],
    ["/account", "/account"],
    ["/no/such/page", "/:pathMatch(.*)*"],
])("%s resolves to the %s route", (path, pattern) => {
    const resolved = memoryRouter().resolve(path);

    expect(resolved.matched.at(-1)?.path).toBe(pattern);
});

test("product links resolve by name", () => {
    expect(
        memoryRouter().resolve({
            name: "single.product",
            params: { slug: "aurora-air-13" },
        }).fullPath,
    ).toBe("/product/aurora-air-13");
});

test("every route loads its page component on navigation", async () => {
    const router = memoryRouter();

    for (const path of [
        "/",
        "/products",
        "/product/aurora-air-13",
        "/checkout",
        "/categories",
        "/success",
        "/login",
        "/register",
        "/forgot-password",
        "/reset-password/abc123",
        "/account",
        "/missing",
    ]) {
        await router.push(path);
        const component =
            router.currentRoute.value.matched.at(-1)?.components?.default;

        expect(typeof component).toBe("object");
    }
});

test("the app router uses hash history and scrolls sensibly", async () => {
    expect(router.options.history.base).toContain("#");

    const scroll = router.options.scrollBehavior;
    if (!scroll) {
        throw new Error("scrollBehavior is not configured");
    }
    const memory = memoryRouter();
    await memory.push("/products");
    const location = memory.currentRoute.value;

    expect(scroll(location, location, null)).toEqual({ top: 0 });
    expect(scroll(location, location, { left: 0, top: 240 })).toEqual({
        left: 0,
        top: 240,
    });
});

test("account pages are for customers, sign-in pages for visitors", () => {
    const router = memoryRouter();

    expect(router.resolve("/account").meta).toEqual({ auth: true });
    for (const path of [
        "/login",
        "/register",
        "/forgot-password",
        "/reset-password/x",
    ]) {
        expect(router.resolve(path).meta).toEqual({ guest: true });
    }
    expect(router.resolve("/checkout").meta).toEqual({});
});
