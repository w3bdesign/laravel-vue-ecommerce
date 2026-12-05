<template>
    <div class="relative overflow-hidden bg-shelf-deep">
        <img
            v-if="src && !backdropFailed"
            :src="src"
            alt=""
            :loading="eager ? 'eager' : 'lazy'"
            decoding="async"
            data-testid="stage-backdrop"
            class="absolute inset-0 h-full w-full scale-110 object-cover opacity-60 blur-2xl"
            @error="backdropFailed = true"
        />
        <ProductImage
            :src="src"
            :alt="alt"
            :eager="eager"
            fit="contain"
            class="relative"
        />
    </div>
</template>

<script setup lang="ts">
/**
 * A fixed-size frame for a product photo of any aspect ratio: the whole photo
 * is shown (object-contain) over a blurred, cover-cropped copy of itself, so
 * portrait and landscape shots fill the same box without being cut off.
 */
import { ref, watch } from "vue";
import ProductImage from "./ProductImage.vue";

const props = withDefaults(
    defineProps<{
        src?: string | null;
        alt?: string;
        eager?: boolean;
    }>(),
    { src: "", alt: "", eager: false },
);

/** A broken photo falls back to the placeholder; drop the blurred copy too. */
const backdropFailed = ref(false);
watch(
    () => props.src,
    () => {
        backdropFailed.value = false;
    },
);
</script>
