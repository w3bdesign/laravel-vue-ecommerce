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
            <ol class="flex flex-wrap items-center gap-x-1.5 gap-y-1">
                <li>
                    <router-link to="/" class="hover:text-ink"
                        >Home</router-link
                    >
                </li>
                <li aria-hidden="true">
                    <ChevronRight :size="14" />
                </li>
                <li>
                    <router-link to="/products" class="hover:text-ink"
                        >All laptops</router-link
                    >
                </li>
                <template v-if="category">
                    <li aria-hidden="true">
                        <ChevronRight :size="14" />
                    </li>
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
                <li aria-hidden="true">
                    <ChevronRight :size="14" />
                </li>
                <li aria-current="page" class="font-semibold text-ink">
                    {{ data.name }}
                </li>
            </ol>
        </nav>

        <div class="grid gap-8 lg:grid-cols-12 lg:gap-12">
            <div class="lg:col-span-7">
                <p class="mb-2 text-xs text-ink-faint">
                    Item no. {{ data.id }}
                </p>
                <ProductStage
                    :src="data.imageUrl"
                    :alt="data.name"
                    eager
                    class="aspect-4/3 border border-rule"
                />
            </div>

            <div class="lg:col-span-5 lg:pt-6">
                <p
                    v-if="category"
                    class="inline-flex items-center gap-2 border border-rule bg-tag px-2.5 py-1 text-xs font-semibold tracking-wide text-ink-soft uppercase"
                >
                    <span
                        class="size-2.5"
                        :style="{ background: lineColor(category.slug) }"
                        aria-hidden="true"
                    />
                    {{ category.name }}
                </p>
                <h1
                    class="mt-3 font-condensed text-4xl leading-none font-black tracking-tight sm:text-5xl"
                >
                    {{ data.name }}
                </h1>
                <p
                    v-if="summary"
                    data-testid="spec-summary"
                    class="mt-3 text-[1.05rem] text-ink-soft"
                >
                    {{ summary }}
                </p>

                <div class="mt-6 inline-block bg-price px-3 pt-3 pb-2">
                    <Price :value="data.price" size="xl" />
                </div>

                <div
                    class="mt-6 border border-dashed border-ink-faint bg-shelf p-5"
                >
                    <p
                        class="inline-block bg-ink px-2 py-1 text-xs font-bold tracking-wide text-white uppercase"
                    >
                        Demo store
                    </p>
                    <ul class="mt-4 space-y-3 text-[0.95rem]">
                        <li
                            v-for="fact in demoFacts"
                            :key="fact.text"
                            class="flex items-start gap-3"
                        >
                            <component
                                :is="fact.icon"
                                :size="20"
                                class="mt-0.5 shrink-0"
                                aria-hidden="true"
                            />
                            <span>{{ fact.text }}</span>
                        </li>
                    </ul>
                </div>

                <AddToCartButton :product="data" size="lg" block class="mt-6" />

                <p
                    v-if="store.quantityOf(data.slug)"
                    class="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-rule pt-4 text-sm"
                    aria-live="polite"
                >
                    <span
                        ><strong>{{ store.quantityOf(data.slug) }}</strong> in
                        your cart</span
                    >
                    <router-link to="/checkout" class="font-semibold underline"
                        >Go to checkout</router-link
                    >
                </p>
            </div>
        </div>

        <div
            class="mt-12 grid gap-8 border-t-2 border-ink pt-10 lg:grid-cols-12 lg:gap-12"
        >
            <section aria-labelledby="about-heading" class="lg:col-span-5">
                <h2
                    id="about-heading"
                    class="font-expanded text-sm font-bold tracking-wide uppercase"
                >
                    About this laptop
                </h2>
                <p class="mt-4 max-w-prose text-[1.05rem] leading-relaxed">
                    {{ data.description }}
                </p>
            </section>

            <section
                v-if="specs.length"
                aria-labelledby="spec-heading"
                class="lg:col-span-7"
            >
                <h2
                    id="spec-heading"
                    class="font-expanded text-sm font-bold tracking-wide uppercase"
                >
                    Product data sheet
                </h2>
                <dl class="mt-4 divide-y divide-rule border border-rule bg-tag">
                    <div
                        v-for="spec in specs"
                        :key="spec.key"
                        class="grid grid-cols-[8rem_1fr] gap-4 px-4 py-3 text-[0.95rem] sm:grid-cols-[10rem_1fr] sm:px-5"
                    >
                        <dt class="text-ink-soft">{{ spec.label }}</dt>
                        <dd class="font-medium">{{ spec.value }}</dd>
                    </div>
                </dl>
            </section>
        </div>
    </article>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { useRoute } from "vue-router";
import {
    ChevronRight,
    CreditCard,
    PackageCheck,
    ShieldCheck,
} from "@lucide/vue";

import BaseButton from "../base/BaseButton.vue";
import BaseLoadingSpinner from "../base/BaseLoadingSpinner.vue";
import Price from "./Price.vue";
import ProductStage from "./ProductStage.vue";
import AddToCartButton from "./AddToCartButton.vue";
import { useProduct } from "../../composables/useApi";
import { usePageTitle } from "../../composables/usePageTitle";
import { MAX_QUANTITY, useCart } from "../../store/useCart";
import { lineColor, primaryCategory } from "../../data/categories";
import { specSheet, specSummary } from "../../utils/specs";

const route = useRoute();
const store = useCart();

const { data, error } = useProduct(() => {
    const { slug } = route.params;
    return Array.isArray(slug) ? slug[0] : slug;
});

const category = computed(() => primaryCategory(data.value));
const specs = computed(() => specSheet(data.value?.specs));
const summary = computed(() => specSummary(data.value?.specs).join(" · "));

const demoFacts = [
    {
        icon: CreditCard,
        text: "Test payments only. Pay with card 4242 4242 4242 4242.",
    },
    {
        icon: ShieldCheck,
        text: "The price is looked up again on the server at checkout.",
    },
    {
        icon: PackageCheck,
        text: `Up to ${MAX_QUANTITY} of each laptop per order.`,
    },
];

usePageTitle(() => data.value?.name);
</script>
