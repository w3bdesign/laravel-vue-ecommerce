<template>
    <base-page-title title="Aisles"
        >Each aisle groups laptops built for one kind of work.</base-page-title
    >

    <base-loading-spinner
        v-if="!categories && !error"
        label="Loading aisles ..."
    />
    <p v-else-if="error" role="alert" class="border border-signal bg-tag p-6">
        Error loading aisles
    </p>

    <template v-else>
        <section
            v-for="category in categories"
            :key="category.slug"
            :aria-labelledby="`aisle-${category.slug}`"
            class="mb-16"
        >
            <div class="mb-6 flex flex-wrap items-center justify-between gap-3">
                <h2
                    :id="`aisle-${category.slug}`"
                    class="flex items-center gap-3 font-expanded text-2xl font-black"
                >
                    <span
                        class="size-4"
                        :style="{ background: lineColor(category.slug) }"
                        aria-hidden="true"
                    />
                    {{ category.name }}
                </h2>
                <router-link
                    :to="{
                        path: '/products',
                        query: { category: category.slug },
                    }"
                    class="text-sm font-semibold underline"
                >
                    Open the {{ category.name }} aisle
                </router-link>
            </div>
            <ShowAllProducts :category="category.slug" :heading-level="3" />
        </section>
    </template>
</template>

<script setup lang="ts">
import BasePageTitle from "../components/base/BasePageTitle.vue";
import BaseLoadingSpinner from "../components/base/BaseLoadingSpinner.vue";
import ShowAllProducts from "../components/Products/ShowAllProducts.vue";
import { useCategories } from "../composables/useApi";
import { lineColor } from "../data/categories";

const { data: categories, error } = useCategories();
</script>
