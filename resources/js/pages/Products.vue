<template>
    <base-page-title :title="activeCategory?.name ?? 'All laptops'">
        {{ subtitle }}
        <template #actions>
            <label class="flex items-center gap-2 text-sm font-semibold">
                Sort
                <select
                    :value="sort"
                    class="min-h-10 rounded-tag border border-ink-faint bg-tag px-3 font-normal"
                    @change="
                        updateQuery({
                            sort:
                                $event.target.value === 'featured'
                                    ? undefined
                                    : $event.target.value,
                        })
                    "
                >
                    <option value="featured">Featured</option>
                    <option value="price-asc">Price: low to high</option>
                    <option value="price-desc">Price: high to low</option>
                    <option value="name">Name</option>
                </select>
            </label>
        </template>
    </base-page-title>

    <CategoryFilter
        :categories="categories ?? []"
        :active="category"
        :query="route.query"
        class="mb-10"
    />

    <ShowAllProducts :category="category" :sort="sort" />
</template>

<script setup>
import { computed } from "vue";
import { useRoute, useRouter } from "vue-router";
import BasePageTitle from "../components/base/BasePageTitle.vue";
import CategoryFilter from "../components/Products/CategoryFilter.vue";
import ShowAllProducts from "../components/Products/ShowAllProducts.vue";
import { useCategories } from "../composables/useApi";

const route = useRoute();
const router = useRouter();
const { data: categories } = useCategories();

const category = computed(() => String(route.query.category ?? ""));
const sort = computed(() => String(route.query.sort ?? "featured"));
const activeCategory = computed(() =>
    categories.value?.find((item) => item.slug === category.value),
);

const subtitle = computed(() =>
    activeCategory.value
        ? `${activeCategory.value.products_count} laptops in this aisle.`
        : "Every model on one shelf. Filter by aisle or sort by price.",
);

const updateQuery = (changes) =>
    router.replace({ query: { ...route.query, ...changes } });
</script>
