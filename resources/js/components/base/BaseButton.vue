<template>
    <component
        :is="to ? 'router-link' : 'button'"
        :to="to"
        :type="to ? undefined : type"
        :class="[buttonClass(variant, size), block && 'w-full']"
    >
        <slot />
    </component>
</template>

<script setup>
import { buttonClass, buttonSizes, buttonVariants } from "./buttonClasses";

defineProps({
    variant: {
        type: String,
        default: "primary",
        validator: (value) => Object.keys(buttonVariants).includes(value),
    },
    size: {
        type: String,
        default: "md",
        validator: (value) => Object.keys(buttonSizes).includes(value),
    },
    type: { type: String, default: "button" },
    to: { type: [String, Object], default: null },
    block: { type: Boolean, default: false },
});
</script>
