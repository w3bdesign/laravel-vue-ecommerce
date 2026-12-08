<template>
    <div class="mx-auto max-w-md">
        <base-page-title :title="title"
            ><template v-if="$slots.lead"><slot name="lead" /></template
        ></base-page-title>

        <div class="border border-rule bg-tag p-5 sm:p-8">
            <slot />
        </div>

        <p v-if="$slots.footer" class="mt-6 text-center text-ink-soft">
            <slot name="footer" />
        </p>

        <aside
            v-if="$slots.demo"
            aria-label="Demo note"
            class="mt-6 border border-dashed border-ink-faint bg-shelf px-4 py-3 text-sm text-ink-soft"
        >
            <slot name="demo" />
        </aside>
    </div>
</template>

<script setup lang="ts">
import BasePageTitle from "../base/BasePageTitle.vue";

defineProps<{ title: string }>();
</script>
