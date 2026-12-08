import "@testing-library/jest-dom/vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/vue";
import { nextTick } from "vue";
import { createPinia, setActivePinia } from "pinia";

import MobileMenu from "../../../resources/js/components/Header/MobileMenu.vue";
import { makeRouter, stubBrowserApis } from "./testRouter";

let browser: ReturnType<typeof stubBrowserApis>;

beforeEach(() => {
    setActivePinia(createPinia());
    browser = stubBrowserApis();
});

afterEach(() => vi.unstubAllGlobals());

const renderMenu = async () => {
    const router = makeRouter();
    await router.push("/");
    await router.isReady();
    const view = render(MobileMenu, {
        global: { plugins: [router], stubs: { transition: false } },
    });
    return { router, ...view };
};

const openMenu = async () => {
    await fireEvent.click(screen.getByRole("button", { name: "Open menu" }));
    return screen.getByRole("dialog", { name: "Menu", hidden: true });
};

test("opens as a modal dialog, locks scrolling and focuses the first link", async () => {
    await renderMenu();
    const toggle = screen.getByRole("button", { name: "Open menu" });
    expect(toggle).toHaveAttribute("aria-expanded", "false");

    const dialog = await openMenu();

    await waitFor(() =>
        expect(HTMLDialogElement.prototype.showModal).toHaveBeenCalled(),
    );
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    expect(document.documentElement.style.overflow).toBe("hidden");
    await waitFor(() =>
        expect(screen.getByRole("link", { name: /home/i })).toHaveFocus(),
    );
    expect(dialog).toBeInTheDocument();
});

test("the toggle closes the menu and focus returns to it", async () => {
    await renderMenu();
    await openMenu();

    const toggle = screen.getAllByRole("button", { name: "Close menu" })[0];
    if (!toggle) throw new Error("toggle missing");
    await fireEvent.click(toggle);

    await waitFor(() =>
        expect(screen.queryByRole("dialog", { hidden: true })).toBeNull(),
    );
    expect(document.documentElement.style.overflow).toBe("");
    await waitFor(() =>
        expect(screen.getByRole("button", { name: "Open menu" })).toHaveFocus(),
    );
});

test("closes with Escape, the cancel event and the in-panel close button", async () => {
    await renderMenu();

    let dialog = await openMenu();
    await fireEvent.keyDown(dialog, { key: "Escape" });
    await waitFor(() =>
        expect(screen.queryByRole("dialog", { hidden: true })).toBeNull(),
    );

    dialog = await openMenu();
    await fireEvent(dialog, new Event("cancel", { cancelable: true }));
    await waitFor(() =>
        expect(screen.queryByRole("dialog", { hidden: true })).toBeNull(),
    );

    dialog = await openMenu();
    const buttons = screen.getAllByRole("button", {
        name: "Close menu",
        hidden: true,
    });
    const inPanel = buttons.find((button) => dialog.contains(button));
    if (!inPanel) throw new Error("close button missing");
    await fireEvent.click(inPanel);
    await waitFor(() =>
        expect(screen.queryByRole("dialog", { hidden: true })).toBeNull(),
    );
});

test("closes on a backdrop click but not on clicks inside the panel", async () => {
    await renderMenu();
    const dialog = await openMenu();

    await fireEvent.click(screen.getByText("Hyllekant"));
    expect(screen.getByRole("dialog", { hidden: true })).toBeInTheDocument();

    await fireEvent.click(dialog);
    await waitFor(() =>
        expect(screen.queryByRole("dialog", { hidden: true })).toBeNull(),
    );
});

test("closes when a link is followed or the route changes", async () => {
    const { router } = await renderMenu();
    await openMenu();

    await fireEvent.click(
        screen.getByRole("link", { name: /all laptops/i, hidden: true }),
    );
    await waitFor(() =>
        expect(screen.queryByRole("dialog", { hidden: true })).toBeNull(),
    );
    await waitFor(() =>
        expect(router.currentRoute.value.fullPath).toBe("/products"),
    );

    await openMenu();
    await router.push("/categories");
    await waitFor(() =>
        expect(screen.queryByRole("dialog", { hidden: true })).toBeNull(),
    );
    // A route change is not a user dismissal, so focus is not pulled back.
    expect(screen.getByRole("button", { name: "Open menu" })).not.toHaveFocus();
});

test("closes when the viewport grows to desktop and cleans up on unmount", async () => {
    const { unmount } = await renderMenu();
    await openMenu();

    browser.emitViewport(false);
    await Promise.resolve();
    expect(screen.getByRole("dialog", { hidden: true })).toBeInTheDocument();

    browser.emitViewport(true);
    await waitFor(() =>
        expect(screen.queryByRole("dialog", { hidden: true })).toBeNull(),
    );

    await openMenu();
    unmount();
    expect(browser.mediaQuery.removeEventListener).toHaveBeenCalledWith(
        "change",
        expect.any(Function),
    );
    expect(document.documentElement.style.overflow).toBe("");
});

test("unmounting while the menu is opening skips the modal and focus", async () => {
    const { unmount } = await renderMenu();

    // A plain click doesn't wait for Vue, so this unmount is queued before the
    // open watcher resumes after its nextTick and the panel is already gone.
    screen.getByRole("button", { name: "Open menu" }).click();
    await nextTick(() => unmount());
    await nextTick();

    expect(HTMLDialogElement.prototype.showModal).not.toHaveBeenCalled();
    expect(document.documentElement.style.overflow).toBe("");
});

test("offers sign-in, or the account once signed in", async () => {
    const { router } = await renderMenu();
    router.addRoute({ path: "/login", component: { template: "<div />" } });
    router.addRoute({ path: "/account", component: { template: "<div />" } });
    await openMenu();

    expect(
        screen.getByRole("link", { name: "Sign in", hidden: true }),
    ).toHaveAttribute("href", "/login");

    const { useAuth } = await import("../../../resources/js/store/useAuth");
    useAuth().user = {
        id: 1,
        name: "Kari",
        email: "k@example.com",
        emailVerified: true,
    };
    await nextTick();

    expect(
        screen.getByRole("link", { name: "Your account", hidden: true }),
    ).toHaveAttribute("href", "/account");
});
