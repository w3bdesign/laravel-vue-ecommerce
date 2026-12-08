<template>
    <header class="on-rail rail text-white">
        <div
            class="mx-auto flex max-w-7xl flex-wrap items-center gap-x-4 gap-y-3 px-4 py-3 sm:px-6 lg:flex-nowrap lg:gap-x-8"
        >
            <AppMark />

            <nav aria-label="Main" class="hidden lg:block">
                <ul class="flex items-center gap-1">
                    <li v-for="link in navLinks" :key="link.to">
                        <router-link
                            :to="link.to"
                            class="relative inline-flex min-h-11 items-center px-3 text-[0.95rem] font-semibold text-white/80 no-underline hover:text-white"
                            exact-active-class="text-white! after:absolute after:inset-x-3 after:bottom-1 after:h-0.5 after:bg-price"
                        >
                            {{ link.label }}
                        </router-link>
                    </li>
                </ul>
            </nav>

            <div
                class="order-last w-full md:order-none md:ml-auto md:w-72 lg:w-auto lg:max-w-md lg:flex-1"
            >
                <SiteSearch />
            </div>

            <div class="ml-auto flex items-center gap-2 md:ml-0">
                <AccountLink />
                <CartTag />
                <div class="lg:hidden">
                    <MobileMenu />
                </div>
            </div>
        </div>
    </header>
</template>

<script setup lang="ts">
import AccountLink from "./AccountLink.vue";
import AppMark from "./AppMark.vue";
import CartTag from "./CartTag.vue";
import MobileMenu from "./MobileMenu.vue";
import SiteSearch from "./Search.vue";
import { navLinks } from "../../data/navigation";
</script>
