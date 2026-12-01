<template>
    <div
        class="mb-8 flex flex-wrap items-end justify-between gap-4 border-b-2 border-ink pb-4"
    >
        <div>
            <h1
                class="font-condensed text-4xl leading-none font-black tracking-tight sm:text-5xl"
            >
                {{ title }}
            </h1>
            <p v-if="$slots.default" class="mt-2 text-ink-soft"><slot /></p>
        </div>
        <slot name="actions" />
    </div>
</template>

<script setup>
import { usePageTitle } from "../../composables/usePageTitle";

const props = defineProps({
    title: { type: String, required: true },
});

usePageTitle(() => props.title);
</script>
