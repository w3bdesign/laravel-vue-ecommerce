import { createMemoryHistory, createRouter, type Router } from "vue-router";

const Blank = { template: "<div />" };

/** A real router with blank pages for the paths the header links to. */
export const makeRouter = (): Router =>
    createRouter({
        history: createMemoryHistory(),
        routes: [
            { path: "/", component: Blank },
            { path: "/products", component: Blank },
            { path: "/categories", component: Blank },
            { path: "/checkout", component: Blank },
            {
                name: "single.product",
                path: "/product/:slug",
                component: Blank,
            },
        ],
    });

/** jsdom lacks `matchMedia` and `HTMLDialogElement#showModal`. */
export const stubBrowserApis = () => {
    const listeners: Array<(event: MediaQueryListEvent) => void> = [];
    const mediaQuery = {
        matches: false,
        addEventListener: vi.fn(
            (_type: string, listener: (event: MediaQueryListEvent) => void) =>
                listeners.push(listener),
        ),
        removeEventListener: vi.fn(),
    };
    vi.stubGlobal(
        "matchMedia",
        vi.fn(() => mediaQuery),
    );
    HTMLDialogElement.prototype.showModal = vi.fn(function (
        this: HTMLDialogElement,
    ) {
        this.setAttribute("open", "");
    });

    return {
        mediaQuery,
        emitViewport: (matches: boolean) => {
            const event = new Event("change");
            Object.defineProperty(event, "matches", { value: matches });
            listeners.forEach((listener) =>
                listener(event as MediaQueryListEvent),
            );
        },
    };
};
