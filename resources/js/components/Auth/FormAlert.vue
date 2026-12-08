<template>
    <p
        role="alert"
        :class="
            message
                ? 'mb-5 border border-signal bg-signal/5 px-4 py-3 text-sm font-medium text-signal-deep'
                : 'sr-only'
        "
    >
        {{ message ?? "" }}
    </p>
</template>

<script setup lang="ts">
// The live region stays mounted so screen readers announce a new message.
defineProps<{ message: string | null }>();
</script>
