<template>
    <section aria-roledescription="carousel" aria-label="Featured laptops">
        <div
            id="hero-carousel"
            ref="track"
            :tabindex="browsable ? 0 : undefined"
            :aria-label="
                browsable
                    ? 'Slides. Use the left and right arrow keys to browse.'
                    : undefined
            "
            class="flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            @scroll.passive="syncIndex"
            @scrollend="settle"
            @keydown.left.prevent="step(-1)"
            @keydown.right.prevent="step(1)"
        >
            <div
                v-for="(product, index) in products"
                :key="product.id"
                role="group"
                aria-roledescription="slide"
                :aria-label="`${index + 1} of ${products.length}`"
                class="w-full shrink-0 snap-center"
            >
                <router-link
                    :to="{
                        name: 'single.product',
                        params: { slug: product.slug },
                    }"
                    :tabindex="index === active ? undefined : -1"
                    class="group relative block no-underline after:pointer-events-none after:absolute after:inset-0 after:z-10 focus-visible:outline-none focus-visible:after:shadow-[inset_0_0_0_3px_var(--color-ink),inset_0_0_0_5px_var(--color-tag)]"
                >
                    <ProductStage
                        :src="product.imageUrl"
                        :eager="index === 0"
                        class="aspect-4/3 sm:aspect-auto sm:h-[min(52vh,26rem)]"
                    />
                    <div class="rail h-2.5" aria-hidden="true" />
                    <div
                        class="relative flex h-16 items-center justify-between gap-4 border border-t-0 border-rule bg-tag px-4 sm:h-20 sm:px-6"
                    >
                        <span
                            class="absolute inset-x-0 top-0 h-1"
                            :style="{
                                background: lineColor(
                                    primaryCategory(product)?.slug,
                                ),
                            }"
                            aria-hidden="true"
                        />
                        <h2
                            class="line-clamp-2 min-w-0 font-expanded text-base leading-tight font-bold group-hover:underline group-focus-visible:underline sm:line-clamp-1 sm:text-2xl"
                        >
                            {{ product.name }}
                        </h2>
                        <span
                            class="shrink-0 bg-price px-2.5 pt-2 pb-1.5 text-ink"
                        >
                            <Price :value="product.price" size="md" />
                        </span>
                    </div>
                </router-link>
            </div>
        </div>

        <div
            v-if="browsable"
            class="mt-4 flex items-center justify-between gap-4"
        >
            <button
                type="button"
                class="inline-flex size-11 shrink-0 items-center justify-center rounded-tag border border-ink bg-tag hover:bg-shelf-deep"
                aria-label="Previous laptop"
                aria-controls="hero-carousel"
                @click="step(-1)"
            >
                <ChevronLeft :size="20" aria-hidden="true" />
            </button>
            <p
                class="text-sm font-semibold tabular-nums sm:hidden"
                aria-live="polite"
            >
                {{ active + 1 }} / {{ products.length }}
            </p>
            <ol class="hidden flex-wrap items-center justify-center sm:flex">
                <li v-for="(product, index) in products" :key="product.id">
                    <button
                        type="button"
                        class="group grid size-6 place-items-center"
                        :aria-label="`Show slide ${index + 1}: ${product.name}`"
                        :aria-current="index === active ? 'true' : undefined"
                        aria-controls="hero-carousel"
                        @click="goTo(index)"
                    >
                        <span
                            class="block size-2.5 rounded-full border border-ink transition-colors"
                            :class="
                                index === active
                                    ? 'bg-ink'
                                    : 'bg-tag group-hover:bg-shelf-deep'
                            "
                            aria-hidden="true"
                        />
                    </button>
                </li>
            </ol>
            <button
                type="button"
                class="inline-flex size-11 shrink-0 items-center justify-center rounded-tag border border-ink bg-tag hover:bg-shelf-deep"
                aria-label="Next laptop"
                aria-controls="hero-carousel"
                @click="step(1)"
            >
                <ChevronRight :size="20" aria-hidden="true" />
            </button>
        </div>
    </section>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, ref, useTemplateRef, watch } from "vue";
import { ChevronLeft, ChevronRight } from "@lucide/vue";
import Price from "../Products/Price.vue";
import ProductStage from "../Products/ProductStage.vue";
import { lineColor, primaryCategory } from "../../data/categories";
import type { Product } from "../../types/api";

const props = defineProps<{ products: Product[] }>();

/** Quiet time after the last scroll event before tracking resumes without `scrollend`. */
const SETTLE_FALLBACK_MS = 1000;

const track = useTemplateRef<HTMLElement>("track");
const active = ref(0);
const browsable = computed(() => props.products.length > 1);

/**
 * The slide a programmatic scroll is heading for. While set, intermediate
 * scroll positions are ignored so the dots, the counter and repeated
 * next/prev presses aren't pulled back mid-animation.
 */
let pending: number | null = null;
let settleTimer: ReturnType<typeof setTimeout> | undefined;

const clearPending = () => {
    pending = null;
    clearTimeout(settleTimer);
};

/** Release the lock once scrolling has been quiet for a while (no `scrollend` support). */
const armFallback = () => {
    clearTimeout(settleTimer);
    settleTimer = setTimeout(clearPending, SETTLE_FALLBACK_MS);
};

const prefersReducedMotion = () =>
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const indexAt = (el: HTMLElement) =>
    Math.min(
        props.products.length - 1,
        Math.max(0, Math.round(el.scrollLeft / el.clientWidth)),
    );

const goTo = (index: number) => {
    const count = props.products.length;
    if (!track.value || count === 0) {
        return;
    }
    const target = ((index % count) + count) % count;
    active.value = target;
    pending = target;
    armFallback();
    track.value.scrollTo({
        left: target * track.value.clientWidth,
        behavior: prefersReducedMotion() ? "auto" : "smooth",
    });
};

const step = (delta: number) => goTo(active.value + delta);

const syncIndex = () => {
    const el = track.value;
    if (!el || el.clientWidth === 0) {
        return;
    }
    const index = indexAt(el);
    if (pending !== null) {
        // Arrived (instant scrolls land here at once); otherwise still moving.
        if (Math.abs(el.scrollLeft - pending * el.clientWidth) < 2) {
            clearPending();
        } else {
            armFallback();
        }
        return;
    }
    active.value = index;
};

/** Native `scrollend`: any scroll, programmatic or a swipe, has come to rest. */
const settle = () => {
    clearPending();
    syncIndex();
};

watch(
    () => props.products.length,
    (count) => {
        clearPending();
        active.value = Math.min(active.value, Math.max(0, count - 1));
    },
);

onBeforeUnmount(() => clearTimeout(settleTimer));
</script>
