<template>
    <RouterLink
        to="/checkout"
        dusk="cart-link"
        class="relative inline-flex min-h-11 items-center gap-2.5 rounded-tag bg-tag px-3 text-ink no-underline transition-colors hover:bg-price"
        :aria-label="label"
    >
        <ShoppingBag :size="20" aria-hidden="true" />
        <span
            dusk="cart-count"
            class="grid min-w-6 place-content-center bg-price px-1.5 font-condensed text-base leading-6 font-black"
            aria-hidden="true"
            >{{ quantity }}</span
        >
        <span
            class="hidden text-sm font-semibold sm:inline"
            aria-hidden="true"
            >{{ formatPrice(total) }}</span
        >
    </RouterLink>
    <span class="sr-only" aria-live="polite">{{ announcement }}</span>
</template>

<script setup lang="ts">
import { computed, shallowRef, watch } from "vue";
import { storeToRefs } from "pinia";
import { ShoppingBag } from "@lucide/vue";
import { useCart } from "../../store/useCart";
import { formatPrice } from "../../utils/functions";

const store = useCart();
const { getCartQuantity: quantity, getCartTotal: total } = storeToRefs(store);

const label = computed(
    () =>
        `Cart: ${quantity.value} ${quantity.value === 1 ? "item" : "items"}, ${formatPrice(total.value)}`,
);

const announcement = shallowRef("");
watch(quantity, (now, before) => {
    announcement.value =
        now > before ? `Added to cart. ${label.value}` : label.value;
});
</script>
