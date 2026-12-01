import { toValue, watchEffect, type MaybeRefOrGetter } from "vue";

const SHOP = "Hyllekant";

/** Keep document.title in step with the page; pass a getter for reactive titles. */
export const usePageTitle = (
    title: MaybeRefOrGetter<string | null | undefined>,
): void => {
    watchEffect(() => {
        const value = toValue(title);
        document.title = value
            ? `${value} · ${SHOP}`
            : `${SHOP} · Laptop demo store`;
    });
};
