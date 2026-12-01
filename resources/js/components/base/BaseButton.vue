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

<script setup lang="ts">
import type { RouteLocationRaw } from "vue-router";
import {
    buttonClass,
    type ButtonSize,
    type ButtonVariant,
} from "./buttonClasses";

const {
    variant = "primary",
    size = "md",
    type = "button",
    to = null,
    block = false,
} = defineProps<{
    variant?: ButtonVariant;
    size?: ButtonSize;
    type?: "button" | "submit" | "reset";
    to?: RouteLocationRaw | null;
    block?: boolean;
}>();
</script>
