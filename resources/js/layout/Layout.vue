<template>
    <a
        href="#main"
        class="sr-only z-50 bg-price px-4 py-3 font-semibold text-ink focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
        @click.prevent="focusMain"
        >Skip to content</a
    >

    <div class="flex min-h-dvh flex-col">
        <AppHeader />
        <p
            class="bg-price px-4 py-1.5 text-center text-[0.8125rem] font-medium text-ink"
        >
            Demo store: fictional laptops, test payments only<span
                class="hidden sm:inline"
                >. Try card 4242 4242 4242 4242</span
            >.
        </p>

        <main
            id="main"
            ref="main"
            tabindex="-1"
            class="mx-auto w-full max-w-7xl flex-1 px-4 py-8 focus:outline-none sm:px-6 sm:py-10"
        >
            <router-view />
        </main>

        <AppFooter />
    </div>
</template>

<script setup lang="ts">
import { onMounted, useTemplateRef } from "vue";
import AppHeader from "../components/Header/AppHeader.vue";
import AppFooter from "../components/Footer/Footer.vue";
import { useAuth } from "../store/useAuth";

const main = useTemplateRef<HTMLElement>("main");
const focusMain = () => main.value?.focus();

// Learn who is signed in once per page load; the header waits on this.
const auth = useAuth();
onMounted(() => {
    auth.ensureLoaded().catch(() => {
        auth.ready = true;
    });
});
</script>
