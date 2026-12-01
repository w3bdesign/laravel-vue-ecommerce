<template>
    <base-button :size="size" :block="block" @click="add">
        <ShoppingBag :size="18" aria-hidden="true" />
        Add To Cart
    </base-button>
</template>

<script setup>
import { ShoppingBag } from "@lucide/vue";
import BaseButton from "../base/BaseButton.vue";
import { useCart } from "../../store/useCart";

const props = defineProps({
    product: { type: Object, required: true },
    size: { type: String, default: "md" },
    block: { type: Boolean, default: false },
});

const store = useCart();

const add = () => store.addToCart({ item: props.product });
</script>
