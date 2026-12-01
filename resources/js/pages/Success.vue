<template>
    <div v-if="order.id" class="mx-auto max-w-2xl">
        <div class="border border-rule bg-tag">
            <div class="flex items-center gap-3 bg-ok px-6 py-4 text-white">
                <CircleCheck :size="24" aria-hidden="true" />
                <h1 class="font-expanded text-xl font-black">
                    Order #{{ order.id }} confirmed
                </h1>
            </div>
            <div class="p-6">
                <p class="text-ink-soft">
                    This was a Stripe test payment, so no money moved and
                    nothing ships.
                </p>
                <ul class="mt-6 divide-y divide-rule border-y border-rule">
                    <li
                        v-for="line in order.products"
                        :key="line.id"
                        class="flex justify-between gap-4 py-3"
                    >
                        <span>{{ line.quantity }} × {{ line.name }}</span>
                        <span class="font-semibold">{{
                            formatPrice(line.unit_price * line.quantity)
                        }}</span>
                    </li>
                </ul>
                <div class="mt-4 flex items-center justify-between">
                    <span class="font-semibold">Paid</span>
                    <span class="bg-price px-2.5 pt-2 pb-1.5"
                        ><Price :value="(order.total ?? 0) / 100"
                    /></span>
                </div>
                <p class="mt-6 text-xs text-ink-faint">
                    Payment reference {{ order.transaction_id }}
                </p>
            </div>
        </div>
        <base-button to="/products" variant="secondary" class="mt-6"
            >Keep browsing</base-button
        >
    </div>

    <div
        v-else
        class="mx-auto max-w-xl border border-rule bg-tag p-8 text-center"
    >
        <h1 class="text-2xl font-bold">No recent order</h1>
        <p class="mt-2 text-ink-soft">
            Completed orders show up here right after checkout.
        </p>
        <base-button to="/products" variant="secondary" class="mt-6"
            >Browse laptops</base-button
        >
    </div>
</template>

<script setup lang="ts">
import { onBeforeRouteLeave } from "vue-router";
import { storeToRefs } from "pinia";
import { CircleCheck } from "@lucide/vue";
import BaseButton from "../components/base/BaseButton.vue";
import Price from "../components/Products/Price.vue";
import { useCart } from "../store/useCart";
import { usePageTitle } from "../composables/usePageTitle";
import { formatPrice } from "../utils/functions";

const store = useCart();
const { getOrderDetails: order } = storeToRefs(store);

usePageTitle("Order confirmed");
onBeforeRouteLeave(() => store.clearOrder());
</script>
