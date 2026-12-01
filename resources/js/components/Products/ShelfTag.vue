<template>
    <article class="group relative flex h-full flex-col">
        <router-link
            :to="productLink"
            tabindex="-1"
            aria-hidden="true"
            class="block overflow-hidden bg-tag"
            :class="photoClass || 'aspect-4/3'"
        >
            <ProductImage
                :src="product.imageUrl"
                :eager="featured"
                class="transition-transform duration-500 ease-out group-hover:scale-[1.03]"
            />
        </router-link>

        <div class="rail h-2.5 shrink-0" aria-hidden="true" />

        <div
            class="relative mx-3 flex flex-1 origin-top flex-col border border-t-0 border-rule bg-tag transition-transform duration-300 ease-out group-hover:rotate-[0.8deg] group-focus-within:rotate-[0.8deg] motion-reduce:transform-none"
            :class="featured ? 'p-5 sm:p-6' : 'p-4'"
        >
            <span
                class="absolute inset-x-0 top-0 h-1"
                :style="{ background: lineColor(category?.slug) }"
                aria-hidden="true"
            />

            <div
                :class="
                    featured
                        ? 'sm:grid sm:grid-cols-[1fr_auto] sm:gap-8'
                        : 'flex flex-1 flex-col'
                "
            >
                <div>
                    <component
                        :is="`h${headingLevel}`"
                        class="pt-1 font-bold leading-tight"
                        :class="featured ? 'text-2xl sm:text-3xl' : 'text-lg'"
                    >
                        <router-link
                            :to="productLink"
                            class="no-underline hover:underline focus-visible:underline"
                        >
                            {{ product.name }}
                        </router-link>
                    </component>

                    <ul
                        v-if="specLines.length"
                        class="mt-2 space-y-0.5 text-ink-soft"
                        :class="featured ? 'text-base' : 'text-sm'"
                    >
                        <li v-for="line in specLines" :key="line">
                            {{ line }}
                        </li>
                    </ul>
                </div>
                <div
                    :class="featured ? 'mt-4 sm:mt-0 sm:w-60' : 'mt-auto pt-4'"
                >
                    <div class="flex flex-wrap items-end justify-between gap-3">
                        <div class="bg-price px-2.5 pt-2 pb-1.5 text-ink">
                            <Price
                                :value="product.price"
                                :size="featured ? 'lg' : 'md'"
                            />
                        </div>
                        <p
                            v-if="category"
                            class="pb-1 text-xs font-semibold uppercase tracking-wide text-ink-faint"
                        >
                            {{ category.name }}
                        </p>
                    </div>
                    <AddToCartButton
                        :product="product"
                        :size="featured ? 'lg' : 'md'"
                        block
                        class="mt-3"
                    />
                </div>
            </div>

            <p
                v-if="inCart"
                :key="inCart"
                dusk="in-cart"
                class="pointer-events-none absolute -top-1 right-3 grid size-16 -rotate-4 animate-stamp place-content-center rounded-full border-2 border-signal bg-tag text-center text-[0.7rem] leading-tight font-bold text-signal uppercase"
            >
                In cart<br /><span class="text-base">×{{ inCart }}</span>
            </p>
        </div>
    </article>
</template>

<script setup lang="ts">
import { computed } from "vue";
import Price from "./Price.vue";
import ProductImage from "./ProductImage.vue";
import AddToCartButton from "./AddToCartButton.vue";
import { useCart } from "../../store/useCart";
import { lineColor, primaryCategory } from "../../data/categories";
import { specSummary } from "../../utils/specs";
import type { Product } from "../../types/api";

const props = withDefaults(
    defineProps<{
        product: Product;
        featured?: boolean;
        photoClass?: string;
        headingLevel?: number;
    }>(),
    { featured: false, photoClass: "", headingLevel: 3 },
);

const store = useCart();

const productLink = computed(() => ({
    name: "single.product",
    params: { slug: props.product.slug },
}));
const category = computed(() => primaryCategory(props.product));
const specLines = computed(() => specSummary(props.product.specs));
const inCart = computed(() => store.quantityOf(props.product.slug));
</script>
