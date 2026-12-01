<template>
    <nav aria-label="Filter by aisle">
        <ul class="flex flex-wrap gap-2">
            <li>
                <router-link
                    :to="linkTo('')"
                    :class="chip"
                    :aria-current="!active ? 'page' : undefined"
                >
                    All
                </router-link>
            </li>
            <li v-for="category in categories" :key="category.slug">
                <router-link
                    :to="linkTo(category.slug)"
                    :class="chip"
                    :aria-current="
                        active === category.slug ? 'page' : undefined
                    "
                >
                    <span
                        class="size-2.5"
                        :style="{ background: lineColor(category.slug) }"
                        aria-hidden="true"
                    />
                    {{ category.name }}
                    <span class="text-ink-faint">{{
                        category.products_count
                    }}</span>
                </router-link>
            </li>
        </ul>
    </nav>
</template>

<script setup lang="ts">
import type { LocationQuery, RouteLocationRaw } from "vue-router";
import { lineColor } from "../../data/categories";
import type { Category } from "../../types/api";

const {
    categories = [],
    active = "",
    query = {},
} = defineProps<{
    categories?: Category[];
    active?: string;
    query?: LocationQuery;
}>();

const chip =
    "inline-flex min-h-10 items-center gap-2 rounded-tag border border-ink-faint bg-tag px-3 text-sm font-semibold no-underline hover:border-ink aria-[current=page]:border-ink aria-[current=page]:bg-ink aria-[current=page]:text-white";

const linkTo = (slug?: string): RouteLocationRaw => ({
    path: "/products",
    query: { ...query, category: slug || undefined },
});
</script>
