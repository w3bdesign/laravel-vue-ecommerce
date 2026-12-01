import { watchEffect } from "vue";

const SHOP = "Hyllekant";

/** Keep document.title in step with the page; pass a getter for reactive titles. */
export const usePageTitle = (title) => {
    watchEffect(() => {
        const value = typeof title === "function" ? title() : title;
        document.title = value
            ? `${value} · ${SHOP}`
            : `${SHOP} · Laptop demo store`;
    });
};
