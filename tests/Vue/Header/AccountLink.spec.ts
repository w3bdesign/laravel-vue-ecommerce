import "@testing-library/jest-dom/vitest";
import { render, screen } from "@testing-library/vue";
import { createPinia, setActivePinia } from "pinia";

import AccountLink from "../../../resources/js/components/Header/AccountLink.vue";
import { useAuth } from "../../../resources/js/store/useAuth";
import { kari } from "../Auth/fixtures";
import { makeRouter } from "./testRouter";

const renderLink = async () => {
    const router = makeRouter();
    router.addRoute({ path: "/login", component: { template: "<div />" } });
    router.addRoute({ path: "/account", component: { template: "<div />" } });
    await router.push("/");
    return render(AccountLink, { global: { plugins: [router] } });
};

beforeEach(() => setActivePinia(createPinia()));

test("holds its space until the session is known", async () => {
    await renderLink();

    expect(screen.getByRole("link", { name: "Sign in" })).toHaveClass(
        "invisible",
    );
});

test("offers sign-in to visitors", async () => {
    useAuth().ready = true;
    await renderLink();

    const link = screen.getByRole("link", { name: "Sign in" });
    expect(link).toHaveAttribute("href", "/login");
    expect(link).not.toHaveClass("invisible");
});

test("links customers to their account", async () => {
    Object.assign(useAuth(), { ready: true, user: kari });
    await renderLink();

    expect(
        screen.getByRole("link", { name: `Your account (${kari.name})` }),
    ).toHaveAttribute("href", "/account");
});
