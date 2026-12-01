<template>
    <div
        role="status"
        class="grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4"
    >
        <span class="sr-only">{{ label }}</span>
        <div
            v-for="n in count"
            :key="n"
            aria-hidden="true"
            class="animate-pulse"
        >
            <div class="aspect-4/3 bg-shelf-deep" />
            <div class="rail h-2" />
            <div class="mx-3 border border-t-0 border-rule bg-tag p-4">
                <div class="h-4 w-2/3 bg-shelf-deep" />
                <div class="mt-3 h-3 w-5/6 bg-shelf" />
                <div class="mt-2 h-3 w-1/2 bg-shelf" />
                <div class="mt-4 h-10 w-1/2 bg-price/50" />
            </div>
        </div>
    </div>
</template>

<script setup>
defineProps({
    label: { type: String, default: "Loading products ..." },
    count: { type: Number, default: 4 },
});
</script>
