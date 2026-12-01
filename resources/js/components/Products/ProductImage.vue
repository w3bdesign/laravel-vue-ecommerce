<template>
    <img
        :src="currentSrc"
        :alt="alt"
        :loading="eager ? 'eager' : 'lazy'"
        :fetchpriority="eager ? 'high' : undefined"
        decoding="async"
        class="h-full w-full object-cover"
        @error="useFallback"
    />
</template>

<script setup lang="ts">
import { ref, watch } from "vue";
import fallbackImage from "../../../img/jpg/product-image.jpg";

const props = withDefaults(
    defineProps<{
        src?: string | null;
        alt?: string;
        eager?: boolean;
    }>(),
    { src: "", alt: "", eager: false },
);

const currentSrc = ref<string>(props.src || fallbackImage);

watch(
    () => props.src,
    (src) => {
        currentSrc.value = src || fallbackImage;
    },
);

const useFallback = () => {
    if (currentSrc.value !== fallbackImage) {
        currentSrc.value = fallbackImage;
    }
};
</script>
