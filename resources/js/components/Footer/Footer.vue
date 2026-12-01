<template>
    <footer class="on-rail rail mt-20 text-white/75">
        <div
            class="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-[1fr_auto] md:items-end"
        >
            <div>
                <AppMark />
                <p class="mt-4 max-w-md text-sm leading-relaxed">
                    A demo store. The laptops, specs and prices are fictional,
                    and payments run in Stripe test mode, so nothing is charged
                    or shipped.
                </p>
            </div>
            <ul class="flex flex-wrap gap-x-6 gap-y-2 text-sm">
                <li>
                    <a
                        :href="repositoryUrl"
                        class="inline-flex items-center gap-1.5 hover:text-white"
                    >
                        <CodeXml :size="16" aria-hidden="true" /> Source on
                        GitHub
                    </a>
                </li>
                <li>
                    <a
                        :href="`${repositoryUrl}/blob/main/DOCS/image-credits.md`"
                        class="hover:text-white"
                        >Photo credits</a
                    >
                </li>
                <li>© {{ year }}</li>
            </ul>
        </div>
    </footer>
</template>

<script setup lang="ts">
import { CodeXml } from "@lucide/vue";
import AppMark from "../Header/AppMark.vue";
import { repositoryUrl } from "../../data/navigation";

const year = new Date().getFullYear();
</script>
