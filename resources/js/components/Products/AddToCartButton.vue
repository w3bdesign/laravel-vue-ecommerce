<template>
    <base-button :size="size" :block="block" @click="add">
        <ShoppingBag :size="18" aria-hidden="true" />
        Add To Cart
    </base-button>
</template>

<script setup lang="ts">
import { ShoppingBag } from "@lucide/vue";
import BaseButton from "../base/BaseButton.vue";
import type { ButtonSize } from "../base/buttonClasses";
import { useCart } from "../../store/useCart";
import type { CartProduct } from "../../types/cart";

const {
    product,
    size = "md",
    block = false,
} = defineProps<{
    product: CartProduct;
    size?: ButtonSize;
    block?: boolean;
}>();

const store = useCart();

const add = () => store.addToCart({ item: product });
</script>
