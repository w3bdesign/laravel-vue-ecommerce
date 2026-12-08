<template>
    <img
        :src="currentSrc"
        :alt="alt"
        :loading="eager ? 'eager' : 'lazy'"
        :fetchpriority="eager ? 'high' : undefined"
        decoding="async"
        :class="[
            'h-full w-full',
            fit === 'contain' ? 'object-contain' : 'object-cover',
        ]"
        @error="useFallback"
    />
</template>

<script setup lang="ts">
import { shallowRef, watch } from "vue";
import fallbackImage from "../../../img/jpg/product-image.jpg";

const {
    src = "",
    alt = "",
    eager = false,
    fit = "cover",
} = defineProps<{
    src?: string | null;
    alt?: string;
    eager?: boolean;
    fit?: "cover" | "contain";
}>();

const currentSrc = shallowRef<string>(src || fallbackImage);

watch(
    () => src,
    (next) => {
        currentSrc.value = next || fallbackImage;
    },
);

const useFallback = () => {
    if (currentSrc.value !== fallbackImage) {
        currentSrc.value = fallbackImage;
    }
};
</script>
