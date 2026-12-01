<template>
    <section aria-labelledby="hero-heading" class="-mt-2">
        <div class="flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
            <h1
                id="hero-heading"
                class="max-w-3xl font-condensed text-[2.4rem] leading-[0.95] font-black tracking-tight sm:text-6xl"
            >
                Laptops, priced at the shelf edge.
            </h1>
            <div class="flex items-center gap-2">
                <button
                    v-for="step in [-1, 1]"
                    :key="step"
                    type="button"
                    class="hidden size-11 items-center justify-center rounded-tag border border-ink bg-tag hover:bg-price sm:inline-flex"
                    :aria-label="
                        step < 0 ? 'Scroll shelf left' : 'Scroll shelf right'
                    "
                    aria-controls="hero-shelf"
                    @click="scrollShelf(step)"
                >
                    <ChevronLeft
                        v-if="step < 0"
                        :size="20"
                        aria-hidden="true"
                    />
                    <ChevronRight v-else :size="20" aria-hidden="true" />
                </button>
                <base-button
                    to="/products"
                    variant="secondary"
                    class="hidden! sm:inline-flex!"
                >
                    Browse all <ArrowRight :size="18" aria-hidden="true" />
                </base-button>
            </div>
        </div>

        <base-loading-spinner v-if="!products && !error" class="mt-6" />
        <p
            v-else-if="error"
            role="alert"
            class="mt-6 border border-signal bg-tag p-6"
        >
            Error loading products
        </p>

        <ul
            v-else
            id="hero-shelf"
            ref="shelf"
            class="mt-6 -mr-4 flex snap-x snap-mandatory overflow-x-auto pb-4 sm:-mr-6 [scrollbar-width:thin]"
        >
            <li
                v-if="featured"
                class="w-[86vw] shrink-0 snap-start sm:w-[40rem] lg:w-[46rem]"
            >
                <ShelfTag
                    :product="featured"
                    featured
                    :heading-level="2"
                    photo-class="h-[22vh] sm:h-[min(40vh,22rem)]"
                />
            </li>
            <li
                v-for="product in rest"
                :key="product.id"
                class="w-[70vw] shrink-0 snap-start sm:w-72"
            >
                <ShelfTag
                    :product="product"
                    :heading-level="2"
                    photo-class="h-[22vh] sm:h-[min(40vh,22rem)]"
                />
            </li>
        </ul>
        <base-button
            to="/products"
            variant="secondary"
            block
            class="mt-2 sm:hidden!"
        >
            Browse all laptops <ArrowRight :size="18" aria-hidden="true" />
        </base-button>
    </section>

    <section
        v-if="categories?.length"
        aria-labelledby="aisles-heading"
        class="mt-20"
    >
        <h2
            id="aisles-heading"
            class="font-condensed text-3xl font-black tracking-tight sm:text-4xl"
        >
            Shop by aisle
        </h2>
        <ul class="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-5">
            <li v-for="category in categories" :key="category.slug">
                <router-link
                    :to="{
                        path: '/products',
                        query: { category: category.slug },
                    }"
                    class="on-rail rail group relative flex min-h-28 flex-col justify-between gap-4 p-4 text-white no-underline sm:min-h-32 sm:p-5"
                >
                    <span
                        class="absolute inset-x-0 top-0 h-1.5"
                        :style="{ background: lineColor(category.slug) }"
                        aria-hidden="true"
                    />
                    <span class="font-expanded text-lg font-black sm:text-xl">{{
                        category.name
                    }}</span>
                    <span
                        class="flex items-center justify-between text-sm text-white/75"
                    >
                        {{ category.products_count }}
                        {{
                            category.products_count === 1 ? "laptop" : "laptops"
                        }}
                        <ArrowRight
                            :size="18"
                            class="transition-transform group-hover:translate-x-1"
                            aria-hidden="true"
                        />
                    </span>
                </router-link>
            </li>
        </ul>
    </section>

    <section
        v-if="byPrice.length"
        aria-labelledby="range-heading"
        class="mt-20"
    >
        <div class="flex flex-wrap items-end justify-between gap-3">
            <h2
                id="range-heading"
                class="font-condensed text-3xl font-black tracking-tight sm:text-4xl"
            >
                Compare the range
            </h2>
            <p class="text-ink-soft">
                Sorted by price. Select a model for its full data sheet.
            </p>
        </div>
        <div class="mt-6"><RangeTable :products="byPrice" /></div>
    </section>

    <section
        aria-labelledby="built-heading"
        class="mt-20 grid gap-8 border-t-2 border-ink pt-10 lg:grid-cols-[1fr_1.4fr]"
    >
        <h2
            id="built-heading"
            class="font-condensed text-3xl font-black tracking-tight sm:text-4xl"
        >
            How this demo works
        </h2>
        <dl class="grid gap-6 sm:grid-cols-2">
            <div v-for="fact in facts" :key="fact.term">
                <dt class="font-bold">{{ fact.term }}</dt>
                <dd class="mt-1 text-ink-soft">{{ fact.detail }}</dd>
            </div>
        </dl>
    </section>
</template>

<script setup lang="ts">
import { computed, useTemplateRef } from "vue";
import { ArrowRight, ChevronLeft, ChevronRight } from "@lucide/vue";
import BaseButton from "../components/base/BaseButton.vue";
import BaseLoadingSpinner from "../components/base/BaseLoadingSpinner.vue";
import ShelfTag from "../components/Products/ShelfTag.vue";
import RangeTable from "../components/Index/RangeTable.vue";
import { useCategories, useProducts } from "../composables/useApi";
import { usePageTitle } from "../composables/usePageTitle";
import { lineColor } from "../data/categories";

const FEATURED_SLUG = "aurora-air-13";

const { data: products, error } = useProducts();
const { data: categories } = useCategories();

const list = computed(() => products.value ?? []);
const featured = computed(
    () =>
        list.value.find((product) => product.slug === FEATURED_SLUG) ??
        list.value[0],
);
const rest = computed(() =>
    list.value.filter((product) => product !== featured.value),
);
const byPrice = computed(() =>
    [...list.value].sort((a, b) => a.price - b.price),
);

const shelf = useTemplateRef<HTMLElement>("shelf");
const scrollShelf = (step: number) => {
    shelf.value?.scrollBy({
        left: step * shelf.value.clientWidth * 0.8,
        behavior: "smooth",
    });
};

const facts = [
    {
        term: "Server-side prices",
        detail: "The cart sends product IDs and quantities only. Laravel looks up every price and computes the total before charging.",
    },
    {
        term: "Stripe test mode",
        detail: "Card entry runs on Stripe Elements. Use 4242 4242 4242 4242 with any future date and CVC.",
    },
    {
        term: "Laravel 13 and Vue 3.5",
        detail: "A JSON API with form requests and API resources, consumed by a Vue SPA built with Vite and Tailwind CSS 4.",
    },
    {
        term: "Tested end to end",
        detail: "PHPUnit covers the API and checkout, Vitest the components, and Laravel Dusk drives the full flow in Chrome.",
    },
];

usePageTitle(null);
</script>
