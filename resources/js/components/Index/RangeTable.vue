<template>
    <section
        class="overflow-x-auto border border-ink bg-tag"
        tabindex="0"
        aria-labelledby="range-heading"
    >
        <table class="w-full min-w-[56rem] border-collapse text-left text-sm">
            <caption class="sr-only">
                Every laptop in the range with its key specs and price
            </caption>
            <thead class="bg-ink text-white">
                <tr>
                    <th
                        scope="col"
                        class="sticky left-0 bg-ink px-4 py-3 font-semibold"
                    >
                        Model
                    </th>
                    <th scope="col" class="px-4 py-3 font-semibold">Aisle</th>
                    <th scope="col" class="px-4 py-3 font-semibold">
                        Processor
                    </th>
                    <th scope="col" class="px-4 py-3 font-semibold">Memory</th>
                    <th scope="col" class="px-4 py-3 font-semibold">Display</th>
                    <th scope="col" class="px-4 py-3 font-semibold">Weight</th>
                    <th scope="col" class="px-4 py-3 text-right font-semibold">
                        Price
                    </th>
                </tr>
            </thead>
            <tbody>
                <tr
                    v-for="product in products"
                    :key="product.id"
                    class="group border-t border-rule hover:bg-shelf"
                >
                    <th
                        scope="row"
                        class="sticky left-0 bg-tag px-4 py-3 font-semibold group-hover:bg-shelf"
                    >
                        <router-link
                            :to="{
                                name: 'single.product',
                                params: { slug: product.slug },
                            }"
                            class="hover:underline"
                        >
                            {{ product.name }}
                        </router-link>
                    </th>
                    <td class="px-4 py-3">
                        <span class="inline-flex items-center gap-2">
                            <span
                                class="size-2.5"
                                :style="{
                                    background: lineColor(
                                        primaryCategory(product)?.slug,
                                    ),
                                }"
                                aria-hidden="true"
                            />
                            {{ primaryCategory(product)?.name }}
                        </span>
                    </td>
                    <td class="px-4 py-3 text-ink-soft">
                        {{ product.specs?.processor }}
                    </td>
                    <td class="px-4 py-3 text-ink-soft">
                        {{ product.specs?.memory }}
                    </td>
                    <td class="px-4 py-3 text-ink-soft">
                        {{ product.specs?.display }}
                    </td>
                    <td class="px-4 py-3 text-ink-soft">
                        {{ product.specs?.weight }}
                    </td>
                    <td class="px-4 py-2 text-right">
                        <span class="inline-block bg-price px-2 pt-1 pb-0.5"
                            ><Price :value="product.price" size="sm"
                        /></span>
                    </td>
                </tr>
            </tbody>
        </table>
    </section>
</template>

<script setup lang="ts">
import Price from "../Products/Price.vue";
import { lineColor, primaryCategory } from "../../data/categories";
import type { Product } from "../../types/api";

defineProps<{ products: Product[] }>();
</script>
