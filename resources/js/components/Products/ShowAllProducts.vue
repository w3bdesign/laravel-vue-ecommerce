<template>
    <div v-if="error" role="alert" class="border border-signal bg-tag p-6">
        <h2 class="text-xl font-bold">Error loading products</h2>
        <p class="mt-1 text-ink-soft">
            The shelf could not be stocked. Check your connection and try again.
        </p>
        <base-button variant="outline" class="mt-4" @click="mutate()"
            >Try again</base-button
        >
    </div>

    <base-loading-spinner v-else-if="!data" :count="8" />

    <p
        v-else-if="!data.length"
        class="border border-rule bg-tag p-6 text-ink-soft"
    >
        No laptops on this shelf yet.
    </p>

    <ul
        v-else
        class="grid grid-cols-1 gap-y-12 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
    >
        <li v-for="product in sortProducts(data)" :key="product.id">
            <ShelfTag :product="product" :heading-level="headingLevel" />
        </li>
    </ul>
</template>

<script setup lang="ts">
import BaseButton from "../base/BaseButton.vue";
import BaseLoadingSpinner from "../base/BaseLoadingSpinner.vue";
import ShelfTag from "./ShelfTag.vue";
import { useProducts } from "../../composables/useApi";
import type { Product } from "../../types/api";

const props = withDefaults(
    defineProps<{
        category?: string;
        sort?: string;
        headingLevel?: number;
    }>(),
    { category: "", sort: "featured", headingLevel: 2 },
);

const { data, error, mutate } = useProducts(() => ({
    category: props.category,
}));

type Sorter = (a: Product, b: Product) => number;

const sorters: Record<string, Sorter> = {
    "price-asc": (a, b) => a.price - b.price,
    "price-desc": (a, b) => b.price - a.price,
    name: (a, b) => a.name.localeCompare(b.name),
};

const sortProducts = (products: Product[]) => {
    const sorter = sorters[props.sort];
    return sorter ? [...products].sort(sorter) : products;
};
</script>
