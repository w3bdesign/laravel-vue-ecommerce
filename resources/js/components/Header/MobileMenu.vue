<template>
    <button
        ref="toggle"
        type="button"
        class="inline-flex size-11 items-center justify-center rounded-tag text-white hover:bg-white/10"
        :aria-expanded="open"
        aria-controls="mobile-menu"
        :aria-label="open ? 'Close menu' : 'Open menu'"
        @click="open ? close() : (open = true)"
    >
        <X v-if="open" :size="24" aria-hidden="true" />
        <Menu v-else :size="24" aria-hidden="true" />
    </button>

    <Teleport to="body">
        <Transition
            enter-active-class="transition duration-300 ease-out-expo"
            enter-from-class="opacity-0 -translate-y-2"
            leave-active-class="transition duration-150 ease-in"
            leave-to-class="opacity-0"
        >
            <div
                v-if="open"
                class="fixed inset-0 z-50 lg:hidden"
                @keydown.esc="close"
                @keydown.tab="trapFocus"
            >
                <div
                    class="absolute inset-0 bg-ink/50"
                    aria-hidden="true"
                    @click="close"
                />
                <div
                    id="mobile-menu"
                    ref="panel"
                    role="dialog"
                    aria-modal="true"
                    aria-label="Menu"
                    class="on-rail relative bg-rail px-4 pt-4 pb-8 text-white shadow-[0_16px_40px_rgb(0_0_0/0.35)]"
                >
                    <div class="flex items-center justify-between">
                        <span class="font-expanded text-xl font-black"
                            >Hyllekant</span
                        >
                        <button
                            type="button"
                            class="inline-flex size-11 items-center justify-center rounded-tag hover:bg-white/10"
                            aria-label="Close menu"
                            @click="close"
                        >
                            <X :size="24" aria-hidden="true" />
                        </button>
                    </div>
                    <nav aria-label="Mobile">
                        <ul
                            class="mt-6 divide-y divide-rail-edge border-y border-rail-edge"
                        >
                            <li v-for="link in navLinks" :key="link.to">
                                <router-link
                                    :to="link.to"
                                    class="flex min-h-14 items-center justify-between font-expanded text-lg font-bold no-underline"
                                    exact-active-class="text-price"
                                    @click="close"
                                >
                                    {{ link.label }}
                                    <ArrowRight :size="20" aria-hidden="true" />
                                </router-link>
                            </li>
                        </ul>
                    </nav>
                </div>
            </div>
        </Transition>
    </Teleport>
</template>

<script setup>
import { nextTick, ref, watch } from "vue";
import { useRoute } from "vue-router";
import { ArrowRight, Menu, X } from "@lucide/vue";
import { navLinks } from "../../data/navigation";

const open = ref(false);
const toggle = ref(null);
const panel = ref(null);
const route = useRoute();

const focusables = () => [
    ...(panel.value?.querySelectorAll("a[href], button") ?? []),
];

const close = () => {
    open.value = false;
    nextTick(() => toggle.value?.focus());
};

const trapFocus = (event) => {
    const items = focusables();
    const first = items[0];
    const last = items.at(-1);
    if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last?.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
    }
};

watch(open, async (isOpen) => {
    document.documentElement.style.overflow = isOpen ? "hidden" : "";
    if (isOpen) {
        await nextTick();
        focusables()[1]?.focus();
    }
});

watch(
    () => route.fullPath,
    () => {
        open.value = false;
    },
);
</script>
