import { defineComponent } from "vue";
import { createMemoryHistory, createRouter, type Router } from "vue-router";

import type { Category, Product } from "../../../resources/js/types/api";

export const categories: Category[] = [
    { id: 1, name: "Ultrabooks", slug: "ultrabooks", products_count: 1 },
    { id: 2, name: "Everyday", slug: "everyday", products_count: 3 },
];

export const makeProduct = (overrides: Partial<Product> = {}): Product => ({
    id: 1,
    name: "Aurora Air 13",
    price: 12990,
    slug: "aurora-air-13",
    description: "A thin and light ultrabook.",
    imageUrl: "/images/products/aurora-air-13.jpg",
    specs: {
        processor: "8-core",
        memory: "16 GB",
        storage: "512 GB",
        display: "13.3 inch",
        weight: "1.1 kg",
    },
    categories: [{ id: 1, name: "Ultrabooks", slug: "ultrabooks" }],
    ...overrides,
});

export const products: Product[] = [
    makeProduct({ id: 1 }),
    makeProduct({
        id: 2,
        name: "Pebble Chromebook 14",
        price: 4990,
        slug: "pebble-chromebook-14",
        imageUrl: "/images/products/pebble-chromebook-14.jpg",
        specs: {},
        categories: [{ id: 2, name: "Everyday", slug: "everyday" }],
    }),
    makeProduct({
        id: 3,
        name: "Kestrel Pro 14",
        price: 24990,
        slug: "kestrel-pro-14",
        imageUrl: "/images/products/kestrel-pro-14.jpg",
        categories: [],
    }),
];

const Blank = defineComponent({ template: "<div />" });

/** A real router with the shop's link targets, for asserting rendered hrefs. */
export const makeRouter = (): Router =>
    createRouter({
        history: createMemoryHistory(),
        routes: [
            { path: "/", component: Blank },
            { path: "/products", component: Blank },
            {
                name: "single.product",
                path: "/product/:slug",
                component: Blank,
            },
            { path: "/:pathMatch(.*)*", component: Blank },
        ],
    });
