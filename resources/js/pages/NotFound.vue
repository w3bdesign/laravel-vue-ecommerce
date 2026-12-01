<template>
    <div class="mx-auto max-w-xl border border-rule bg-tag p-8 text-center">
        <h1 class="text-2xl font-bold">This aisle doesn't exist</h1>
        <p class="mt-2 text-ink-soft">
            The page you asked for isn't part of the shop.
        </p>
        <base-button to="/" variant="secondary" class="mt-6"
            >Back to the shop</base-button
        >
    </div>
</template>

<script setup lang="ts">
import BaseButton from "../components/base/BaseButton.vue";
import { usePageTitle } from "../composables/usePageTitle";

usePageTitle("Not found");
</script>
