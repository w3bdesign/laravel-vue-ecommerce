<template>
    <span class="inline-flex items-baseline">
        <span class="sr-only">{{ formatPrice(value) }}</span>
        <span
            aria-hidden="true"
            class="inline-flex items-baseline gap-1 font-condensed leading-none font-black tracking-tight"
            :class="currencyFirst && 'flex-row-reverse'"
        >
            <span :class="numberSize">{{ number }}</span>
            <span class="font-bold tracking-normal" :class="symbolSize">{{
                symbol
            }}</span>
        </span>
    </span>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { formatPrice, formatPriceParts } from "../../utils/functions";

type PriceSize = "sm" | "md" | "lg" | "xl";

const props = withDefaults(
    defineProps<{
        value: number;
        size?: PriceSize;
    }>(),
    { size: "md" },
);

const parts = computed(() => formatPriceParts(props.value));
const number = computed(() => parts.value.number);
const symbol = computed(() => parts.value.symbol);
const currencyFirst = computed(() => parts.value.currencyFirst);

const numberSize = computed(
    () =>
        ({
            sm: "text-lg",
            md: "text-[2rem]",
            lg: "text-5xl",
            xl: "text-6xl sm:text-7xl",
        })[props.size],
);

const symbolSize = computed(
    () =>
        ({
            sm: "text-xs",
            md: "text-base",
            lg: "text-xl",
            xl: "text-2xl",
        })[props.size],
);
</script>
