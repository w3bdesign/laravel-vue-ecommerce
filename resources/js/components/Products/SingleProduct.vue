<template>
    <div
        v-if="error"
        role="alert"
        class="mx-auto max-w-xl border border-rule bg-tag p-8 text-center"
    >
        <h1 class="text-2xl font-bold">This laptop isn't on the shelf</h1>
        <p class="mt-2 text-ink-soft">
            It may have been moved or the link is wrong.
        </p>
        <base-button to="/products" variant="secondary" class="mt-6"
            >Browse all laptops</base-button
        >
    </div>

    <base-loading-spinner
        v-else-if="!data"
        label="Loading product ..."
        :count="1"
    />

    <article v-else>
        <nav aria-label="Breadcrumb" class="mb-6 text-sm text-ink-soft">
            <ol class="flex flex-wrap items-center gap-x-2">
                <li>
                    <router-link to="/products" class="hover:text-ink"
                        >All laptops</router-link
                    >
                </li>
                <template v-if="category">
                    <li aria-hidden="true">/</li>
                    <li>
                        <router-link
                            :to="{
                                path: '/products',
                                query: { category: category.slug },
                            }"
                            class="hover:text-ink"
                            >{{ category.name }}</router-link
                        >
                    </li>
                </template>
                <li aria-hidden="true">/</li>
                <li aria-current="page" class="font-semibold text-ink">
                    {{ data.name }}
                </li>
            </ol>
        </nav>

        <div class="grid gap-10 lg:grid-cols-12 lg:gap-12">
            <div class="lg:col-span-7">
                <div class="aspect-4/3 overflow-hidden bg-tag">
                    <ProductImage :src="data.imageUrl" :alt="data.name" eager />
                </div>
                <div class="rail h-3" aria-hidden="true" />

                <section
                    v-if="specs.length"
                    aria-labelledby="spec-heading"
                    class="mx-3 border border-t-0 border-rule bg-tag p-5 sm:p-6"
                >
                    <h2
                        id="spec-heading"
                        class="font-expanded text-sm font-bold uppercase tracking-wide"
                    >
                        Product data sheet
                    </h2>
                    <dl class="mt-4 divide-y divide-rule border-y border-rule">
                        <div
                            v-for="spec in specs"
                            :key="spec.key"
                            class="grid grid-cols-[9rem_1fr] gap-4 py-2.5 text-[0.95rem]"
                        >
                            <dt class="text-ink-soft">{{ spec.label }}</dt>
                            <dd class="font-medium">{{ spec.value }}</dd>
                        </div>
                    </dl>
                </section>
            </div>

            <div class="lg:col-span-5">
                <div
                    class="relative border border-rule bg-tag p-6 sm:p-8 lg:sticky lg:top-6"
                >
                    <span
                        class="absolute inset-x-0 top-0 h-1.5"
                        :style="{ background: lineColor(category?.slug) }"
                        aria-hidden="true"
                    />
                    <h1
                        class="font-condensed text-4xl leading-none font-black tracking-tight sm:text-5xl"
                    >
                        {{ data.name }}
                    </h1>
                    <p
                        class="mt-4 max-w-prose text-[1.05rem] leading-relaxed text-ink-soft"
                    >
                        {{ data.description }}
                    </p>

                    <div class="mt-6 inline-block bg-price px-3 pt-3 pb-2">
                        <Price :value="data.price" size="xl" />
                    </div>

                    <AddToCartButton
                        :product="data"
                        size="lg"
                        block
                        class="mt-6"
                    />

                    <p
                        v-if="inCart"
                        class="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-rule pt-4 text-sm"
                        aria-live="polite"
                    >
                        <span
                            ><strong>{{ inCart }}</strong> in your cart</span
                        >
                        <router-link
                            to="/checkout"
                            class="font-semibold underline"
                            >Go to checkout</router-link
                        >
                    </p>
                </div>
            </div>
        </div>
    </article>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { useRoute } from "vue-router";

import BaseButton from "../base/BaseButton.vue";
import BaseLoadingSpinner from "../base/BaseLoadingSpinner.vue";
import Price from "./Price.vue";
import ProductImage from "./ProductImage.vue";
import AddToCartButton from "./AddToCartButton.vue";
import { useProduct } from "../../composables/useApi";
import { usePageTitle } from "../../composables/usePageTitle";
import { useCart } from "../../store/useCart";
import { lineColor, primaryCategory } from "../../data/categories";
import { specSheet } from "../../utils/specs";

const route = useRoute();
const store = useCart();

const { data, error } = useProduct(() => {
    const { slug } = route.params;
    return Array.isArray(slug) ? slug[0] : slug;
});

const category = computed(() => primaryCategory(data.value));
const specs = computed(() => specSheet(data.value?.specs));
const inCart = computed(() =>
    data.value ? store.quantityOf(data.value.slug) : 0,
);

usePageTitle(() => data.value?.name);
</script>
