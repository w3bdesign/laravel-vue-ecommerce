import { nextTick, ref } from "vue";
import { usePageTitle } from "../../../resources/js/composables/usePageTitle";

test("sets the page title and follows reactive changes", async () => {
    const title = ref<string | null>("Checkout");

    usePageTitle(title);
    expect(document.title).toBe("Checkout · Hyllekant");

    title.value = null;
    await nextTick();
    expect(document.title).toBe("Hyllekant · Laptop demo store");
});

test("uses the store title for an empty value", () => {
    usePageTitle(() => "");

    expect(document.title).toBe("Hyllekant · Laptop demo store");
});
