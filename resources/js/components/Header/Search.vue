<template>
    <div ref="root" class="relative w-full">
        <label for="site-search" class="sr-only">Search laptops</label>
        <SearchIcon
            :size="18"
            class="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-white/70"
            aria-hidden="true"
        />
        <input
            id="site-search"
            ref="input"
            v-model="term"
            type="search"
            role="combobox"
            autocomplete="off"
            aria-autocomplete="list"
            aria-controls="search-results"
            :aria-expanded="open"
            :aria-activedescendant="
                activeIndex >= 0 ? `search-option-${activeIndex}` : undefined
            "
            placeholder="Search laptops"
            class="min-h-11 w-full rounded-tag border border-rail-edge bg-white/8 pr-10 pl-10 text-[0.95rem] text-white placeholder:text-white/65 focus:border-price focus:outline-none"
            @focus="focused = true"
            @keydown.down.prevent="move(1)"
            @keydown.up.prevent="move(-1)"
            @keydown.enter="choose(activeIndex)"
            @keydown.esc="close"
        />
        <kbd
            v-if="!term"
            class="pointer-events-none absolute top-1/2 right-3 hidden -translate-y-1/2 rounded-tag border border-rail-edge px-1.5 text-xs text-white/70 md:block"
            aria-hidden="true"
            >/</kbd
        >

        <div
            v-show="open"
            class="absolute inset-x-0 top-full z-40 mt-2 max-h-[min(28rem,70vh)] overflow-y-auto border border-ink bg-tag text-ink shadow-[0_12px_32px_rgb(20_21_22/0.22)]"
        >
            <p v-if="results.length === 0" class="p-4 text-sm text-ink-soft">
                No laptops match “{{ debounced }}”.
            </p>
            <!--
                WAI-ARIA APG combobox pattern. A native <datalist>/<select>
                cannot render product images, categories or prices, and
                <datalist> styling/announcements vary across browsers.
            -->
            <ul id="search-results" role="listbox" aria-label="Search results">
                <li
                    v-for="(product, index) in results"
                    :id="`search-option-${index}`"
                    :key="product.id"
                    role="option"
                    :aria-selected="index === activeIndex"
                    class="flex cursor-pointer items-center gap-3 border-b border-rule p-3 last:border-b-0"
                    :class="
                        index === activeIndex ? 'bg-price' : 'hover:bg-shelf'
                    "
                    @mousedown.prevent="choose(index)"
                    @mousemove="activeIndex = index"
                >
                    <span class="h-12 w-16 shrink-0 overflow-hidden bg-shelf">
                        <ProductImage :src="product.imageUrl" alt="" />
                    </span>
                    <span class="min-w-0 flex-1">
                        <span class="block truncate font-semibold">{{
                            product.name
                        }}</span>
                        <span class="block truncate text-xs text-ink-soft">{{
                            product.categories?.[0]?.name
                        }}</span>
                    </span>
                    <Price :value="product.price" size="sm" />
                </li>
            </ul>
        </div>
    </div>
</template>

<script setup lang="ts">
import {
    computed,
    onBeforeUnmount,
    onMounted,
    shallowRef,
    useTemplateRef,
    watch,
} from "vue";
import { useRouter } from "vue-router";
import { Search as SearchIcon } from "@lucide/vue";
import ProductImage from "../Products/ProductImage.vue";
import Price from "../Products/Price.vue";
import { useProducts } from "../../composables/useApi";

const router = useRouter();
const root = useTemplateRef<HTMLElement>("root");
const input = useTemplateRef<HTMLInputElement>("input");
const term = shallowRef("");
const debounced = shallowRef("");
const focused = shallowRef(false);
const activeIndex = shallowRef(-1);

let timer: ReturnType<typeof setTimeout> | undefined;
watch(term, (value) => {
    clearTimeout(timer);
    timer = setTimeout(() => {
        debounced.value = value.trim();
        activeIndex.value = -1;
    }, 180);
});

const { data } = useProducts(() =>
    debounced.value ? { q: debounced.value } : null,
);

const results = computed(() => (debounced.value ? (data.value ?? []) : []));
const open = computed(
    () =>
        focused.value && debounced.value.length > 0 && data.value !== undefined,
);

const move = (step: number) => {
    if (!results.value.length) {
        return;
    }
    const count = results.value.length;
    activeIndex.value = (activeIndex.value + step + count) % count;
};

const close = () => {
    focused.value = false;
    activeIndex.value = -1;
};

const choose = (index: number) => {
    const product = results.value[index];
    if (!product) {
        return;
    }
    router.push({ name: "single.product", params: { slug: product.slug } });
    term.value = "";
    debounced.value = "";
    close();
    input.value?.blur();
};

const onPointerDown = (event: PointerEvent) => {
    const { target } = event;
    if (!(target instanceof Node) || !root.value?.contains(target)) {
        close();
    }
};

const onSlash = (event: KeyboardEvent) => {
    const typing = ["INPUT", "TEXTAREA", "SELECT"].includes(
        document.activeElement?.tagName ?? "",
    );
    if (event.key === "/" && !typing && !event.metaKey && !event.ctrlKey) {
        event.preventDefault();
        input.value?.focus();
    }
};

onMounted(() => {
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onSlash);
});

onBeforeUnmount(() => {
    clearTimeout(timer);
    document.removeEventListener("pointerdown", onPointerDown);
    document.removeEventListener("keydown", onSlash);
});
</script>
