<template>
    <section aria-labelledby="cart-heading" class="border border-rule bg-tag">
        <h2
            id="cart-heading"
            class="border-b border-rule px-5 py-4 font-expanded text-lg font-black"
        >
            Cart summary
        </h2>

        <ul class="divide-y divide-rule">
            <li
                v-for="item in items"
                :key="item.slug"
                class="grid grid-cols-[4.5rem_1fr] gap-4 px-5 py-4"
            >
                <div class="aspect-4/3 overflow-hidden bg-shelf">
                    <ProductImage :src="item.imageUrl" alt="" />
                </div>
                <div class="min-w-0">
                    <div class="flex items-start justify-between gap-3">
                        <router-link
                            :to="{
                                name: 'single.product',
                                params: { slug: item.slug },
                            }"
                            class="font-semibold hover:underline"
                        >
                            {{ item.name }}
                        </router-link>
                        <span class="shrink-0 font-semibold">{{
                            formatPrice(item.price * item.quantity)
                        }}</span>
                    </div>
                    <p class="text-sm text-ink-soft">
                        {{ formatPrice(item.price) }} each
                    </p>

                    <div class="mt-2 flex items-center justify-between">
                        <fieldset
                            class="inline-flex items-center border border-ink-faint"
                        >
                            <legend class="sr-only">
                                Quantity of {{ item.name }}
                            </legend>
                            <button
                                type="button"
                                class="grid size-9 place-content-center hover:bg-shelf"
                                :aria-label="`Decrease quantity of ${item.name}`"
                                @click="
                                    store.setQuantity({
                                        item,
                                        quantity: item.quantity - 1,
                                    })
                                "
                            >
                                <Minus :size="16" aria-hidden="true" />
                            </button>
                            <output
                                class="w-8 text-center font-semibold"
                                aria-live="polite"
                                >{{ item.quantity }}</output
                            >
                            <button
                                type="button"
                                class="grid size-9 place-content-center hover:bg-shelf disabled:opacity-40"
                                :disabled="item.quantity >= MAX_QUANTITY"
                                :aria-label="`Increase quantity of ${item.name}`"
                                @click="
                                    store.setQuantity({
                                        item,
                                        quantity: item.quantity + 1,
                                    })
                                "
                            >
                                <Plus :size="16" aria-hidden="true" />
                            </button>
                        </fieldset>
                        <button
                            type="button"
                            class="inline-flex min-h-9 items-center gap-1.5 px-2 text-sm text-ink-soft hover:text-signal-deep"
                            @click="store.removeProductFromCart({ item })"
                        >
                            <Trash2 :size="16" aria-hidden="true" />
                            Remove<span class="sr-only"> {{ item.name }}</span>
                        </button>
                    </div>
                </div>
            </li>
        </ul>

        <div
            class="flex items-end justify-between gap-4 border-t-2 border-ink px-5 py-4"
        >
            <div>
                <p class="font-semibold">Total</p>
                <p class="text-xs text-ink-soft">
                    Confirmed by the server at payment
                </p>
            </div>
            <span class="bg-price px-2.5 pt-2 pb-1.5"
                ><Price :value="total" size="md"
            /></span>
        </div>
    </section>
</template>

<script setup lang="ts">
import { storeToRefs } from "pinia";
import { Minus, Plus, Trash2 } from "@lucide/vue";
import Price from "../Products/Price.vue";
import ProductImage from "../Products/ProductImage.vue";
import { formatPrice } from "../../utils/functions";
import { MAX_QUANTITY, useCart } from "../../store/useCart";

const store = useCart();
const { getCartContent: items, getCartTotal: total } = storeToRefs(store);
</script>
