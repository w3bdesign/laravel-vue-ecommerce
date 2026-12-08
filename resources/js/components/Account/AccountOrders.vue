<template>
    <div class="mt-4">
        <div
            v-if="error"
            role="alert"
            class="flex flex-wrap items-center justify-between gap-3 border border-signal bg-signal/5 px-4 py-3 text-sm font-medium text-signal-deep"
        >
            Couldn't load your orders.
            <BaseButton variant="outline" size="sm" @click="mutate()"
                >Try again</BaseButton
            >
        </div>

        <template v-else-if="!data">
            <output class="sr-only">Loading orders</output>
            <ul aria-hidden="true" class="space-y-3">
                <li
                    v-for="n in 3"
                    :key="n"
                    class="h-28 animate-pulse border border-rule bg-tag"
                />
            </ul>
        </template>

        <div
            v-else-if="data.meta.total === 0"
            class="border border-rule bg-tag p-6 sm:p-8"
        >
            <p class="font-semibold">No orders yet</p>
            <p class="mt-1 text-ink-soft">
                Anything you buy with {{ email }} shows up here, including guest
                checkouts.
            </p>
            <BaseButton to="/products" variant="secondary" class="mt-5"
                >Browse laptops</BaseButton
            >
        </div>

        <template v-else>
            <ol class="space-y-3">
                <li
                    v-for="order in data.data"
                    :key="order.id"
                    class="border border-rule bg-tag"
                >
                    <div
                        class="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b border-rule px-5 py-3"
                    >
                        <h3 class="font-expanded font-black">
                            Order #{{ order.id }}
                        </h3>
                        <time
                            :datetime="order.created_at"
                            class="text-sm text-ink-soft"
                            >{{ formatDate(order.created_at) }}</time
                        >
                    </div>
                    <div
                        class="flex flex-wrap items-end justify-between gap-4 px-5 py-4"
                    >
                        <ul class="min-w-0 space-y-1">
                            <li v-for="line in order.products" :key="line.id">
                                {{ line.quantity }} ×
                                <RouterLink
                                    :to="{
                                        name: 'single.product',
                                        params: { slug: line.slug },
                                    }"
                                    >{{ line.name }}</RouterLink
                                >
                                <!-- Orders from before unit prices were stored have 0. -->
                                <span
                                    v-if="
                                        line.quantity > 1 && line.unit_price > 0
                                    "
                                    class="text-sm whitespace-nowrap text-ink-soft"
                                >
                                    ·
                                    {{ formatPrice(line.unit_price) }}
                                    each</span
                                >
                            </li>
                        </ul>
                        <span class="ml-auto bg-price px-2.5 pt-2 pb-1.5"
                            ><span class="sr-only">Total </span
                            ><Price :value="order.total / 100"
                        /></span>
                    </div>
                </li>
            </ol>

            <nav
                v-if="data.meta.last_page > 1"
                aria-label="Order pages"
                class="mt-6 flex flex-wrap items-center justify-between gap-3"
            >
                <BaseButton
                    variant="outline"
                    size="sm"
                    :disabled="page === 1"
                    @click="page--"
                    >Newer orders</BaseButton
                >
                <span class="text-sm text-ink-soft"
                    >Page {{ page }} of {{ data.meta.last_page }}</span
                >
                <BaseButton
                    variant="outline"
                    size="sm"
                    :disabled="page === data.meta.last_page"
                    @click="page++"
                    >Older orders</BaseButton
                >
            </nav>
        </template>
    </div>
</template>

<script setup lang="ts">
import { shallowRef } from "vue";

import BaseButton from "../base/BaseButton.vue";
import Price from "../Products/Price.vue";
import { useAccountOrders } from "../../composables/useApi";
import { formatDate, formatPrice } from "../../utils/functions";

const { userId } = defineProps<{ userId: number; email: string }>();

const page = shallowRef(1);
const { data, error, mutate } = useAccountOrders(
    () => userId,
    () => page.value,
);
</script>
