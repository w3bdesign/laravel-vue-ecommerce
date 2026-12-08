import { createPinia, setActivePinia } from "pinia";
import { createMemoryHistory, createRouter } from "vue-router";

import { authGuard } from "../../../resources/js/router/guards";
import { useAuth } from "../../../resources/js/store/useAuth";
import { kari } from "../Auth/fixtures";

const Blank = { template: "<div />" };

const makeRouter = () => {
    const router = createRouter({
        history: createMemoryHistory(),
        routes: [
            { path: "/", component: Blank },
            { path: "/login", component: Blank, meta: { guest: true } },
            { path: "/account", component: Blank, meta: { auth: true } },
        ],
    });
    router.beforeEach(authGuard);
    return router;
};

beforeEach(() => setActivePinia(createPinia()));

test("public pages never wait on the session", async () => {
    const auth = useAuth();
    const ensure = vi.spyOn(auth, "ensureLoaded");
    const router = makeRouter();

    await router.push("/");

    expect(ensure).not.toHaveBeenCalled();
    expect(router.currentRoute.value.fullPath).toBe("/");
});

test("signed-out visitors go to sign in, remembering where they were headed", async () => {
    vi.spyOn(useAuth(), "ensureLoaded").mockResolvedValue(null);
    const router = makeRouter();

    await router.push("/account?tab=orders");

    expect(router.currentRoute.value.path).toBe("/login");
    expect(router.currentRoute.value.query.redirect).toBe(
        "/account?tab=orders",
    );
});

test("signed-in customers skip the sign-in page", async () => {
    vi.spyOn(useAuth(), "ensureLoaded").mockResolvedValue(kari);
    const router = makeRouter();

    await router.push("/login");
    expect(router.currentRoute.value.path).toBe("/account");

    await router.push("/account");
    expect(router.currentRoute.value.path).toBe("/account");
});

test("a failed session check counts as signed out", async () => {
    vi.spyOn(useAuth(), "ensureLoaded").mockRejectedValue(new Error("down"));
    const router = makeRouter();

    await router.push("/login");

    expect(router.currentRoute.value.path).toBe("/login");
});
