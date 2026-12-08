<template>
    <div v-if="error" role="alert" class="border border-signal bg-tag p-6">
        <h2 class="text-xl font-bold">Error loading products</h2>
        <p class="mt-1 text-ink-soft">
            The shelf could not be stocked. Check your connection and try again.
        </p>
        <BaseButton variant="outline" class="mt-4" @click="mutate()"
            >Try again</BaseButton
        >
    </div>

    <BaseLoadingSpinner v-else-if="!sortedProducts" :count="8" />

    <p
        v-else-if="!sortedProducts.length"
        class="border border-rule bg-tag p-6 text-ink-soft"
    >
        No laptops on this shelf yet.
    </p>

    <ul
        v-else
        class="grid grid-cols-1 gap-y-12 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
    >
        <li v-for="product in sortedProducts" :key="product.id">
            <ShelfTag :product="product" :heading-level="headingLevel" />
        </li>
    </ul>
</template>

<script setup lang="ts">
import { computed } from "vue";

import BaseButton from "../base/BaseButton.vue";
import BaseLoadingSpinner from "../base/BaseLoadingSpinner.vue";
import ShelfTag from "./ShelfTag.vue";
import { useProducts } from "../../composables/useApi";
import type { Product } from "../../types/api";

const {
    category = "",
    sort = "featured",
    headingLevel = 2,
} = defineProps<{
    category?: string;
    sort?: string;
    headingLevel?: number;
}>();

const { data, error, mutate } = useProducts(() => ({ category }));

type Sorter = (a: Product, b: Product) => number;

const sorters: Record<string, Sorter> = {
    "price-asc": (a, b) => a.price - b.price,
    "price-desc": (a, b) => b.price - a.price,
    name: (a, b) => a.name.localeCompare(b.name),
};

// Sorted once per data or sort change, not on every render.
// Undefined while the products are still loading.
const sortedProducts = computed(() => {
    if (!data.value) {
        return undefined;
    }
    const sorter = sorters[sort];
    return sorter ? [...data.value].sort(sorter) : data.value;
});
</script>
