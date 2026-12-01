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

<script setup>
import { ref, watch } from "vue";
import fallbackImage from "../../../img/jpg/product-image.jpg";

const props = defineProps({
    src: { type: String, default: "" },
    alt: { type: String, default: "" },
    eager: { type: Boolean, default: false },
});

const currentSrc = ref(props.src || fallbackImage);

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
