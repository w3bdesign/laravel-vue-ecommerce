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
            @after-leave="restoreFocus"
        >
            <dialog
                v-if="open"
                id="mobile-menu"
                ref="panel"
                aria-label="Menu"
                class="on-rail fixed inset-x-0 top-0 bottom-auto m-0 h-auto max-h-none w-full max-w-none border-0 bg-rail p-0 text-white shadow-[0_16px_40px_rgb(0_0_0/0.35)] backdrop:bg-ink/50 lg:hidden"
                @keydown.esc.prevent="close"
                @cancel.prevent="close"
                @click="onDialogClick"
            >
                <div class="px-4 pt-4 pb-8">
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
                                <RouterLink
                                    :to="link.to"
                                    class="flex min-h-14 items-center justify-between font-expanded text-lg font-bold no-underline"
                                    exact-active-class="text-price"
                                    @click="close"
                                >
                                    {{ link.label }}
                                    <ArrowRight :size="20" aria-hidden="true" />
                                </RouterLink>
                            </li>
                            <li>
                                <RouterLink
                                    :to="auth.signedIn ? '/account' : '/login'"
                                    class="flex min-h-14 items-center justify-between font-expanded text-lg font-bold no-underline"
                                    active-class="text-price"
                                    @click="close"
                                >
                                    {{
                                        auth.signedIn
                                            ? "Your account"
                                            : "Sign in"
                                    }}
                                    <UserRound :size="20" aria-hidden="true" />
                                </RouterLink>
                            </li>
                        </ul>
                    </nav>
                </div>
            </dialog>
        </Transition>
    </Teleport>
</template>

<script setup lang="ts">
import {
    nextTick,
    onBeforeUnmount,
    onMounted,
    shallowRef,
    useTemplateRef,
    watch,
} from "vue";
import { useRoute } from "vue-router";
import { ArrowRight, Menu, UserRound, X } from "@lucide/vue";
import { navLinks } from "../../data/navigation";
import { useAuth } from "../../store/useAuth";

const auth = useAuth();

const open = shallowRef(false);
const toggle = useTemplateRef<HTMLButtonElement>("toggle");
const panel = useTemplateRef<HTMLDialogElement>("panel");
const route = useRoute();

const focusables = (): HTMLElement[] => [
    ...(panel.value?.querySelectorAll<HTMLElement>("a[href], button") ?? []),
];

let returnFocus = false;

const close = () => {
    returnFocus = true;
    open.value = false;
};

// The page stays inert until the modal dialog leaves the DOM, so the toggle
// can only take focus back once the leave transition has finished.
const restoreFocus = () => {
    if (returnFocus) {
        toggle.value?.focus();
    }
    returnFocus = false;
};

// Clicks on the ::backdrop are dispatched to the <dialog> element itself.
const onDialogClick = (event: MouseEvent) => {
    if (event.target === panel.value) {
        close();
    }
};

watch(open, async (isOpen) => {
    document.documentElement.style.overflow = isOpen ? "hidden" : "";
    if (isOpen) {
        returnFocus = false;
        await nextTick();
        panel.value?.showModal();
        focusables()[1]?.focus();
    }
});

watch(
    () => route.fullPath,
    () => {
        open.value = false;
    },
);

// The dialog is hidden from lg up, but a modal dialog keeps the page inert
// even while hidden, so close it if the viewport grows (e.g. tablet rotation).
let desktop: MediaQueryList | undefined;
const onViewportChange = (event: MediaQueryListEvent) => {
    if (event.matches) {
        open.value = false;
    }
};

onMounted(() => {
    desktop = window.matchMedia("(min-width: 64rem)");
    desktop.addEventListener("change", onViewportChange);
});

onBeforeUnmount(() => {
    desktop?.removeEventListener("change", onViewportChange);
    document.documentElement.style.overflow = "";
});
</script>
