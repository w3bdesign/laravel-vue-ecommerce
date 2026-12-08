<template>
    <router-link
        :to="auth.signedIn ? '/account' : '/login'"
        dusk="account-link"
        class="inline-flex min-h-11 items-center gap-2 rounded-tag px-2.5 text-[0.95rem] font-semibold text-white/80 no-underline transition-colors hover:bg-white/10 hover:text-white"
        :class="!auth.ready && 'invisible'"
        :aria-label="
            auth.signedIn ? `Your account (${auth.user?.name})` : undefined
        "
        active-class="text-white!"
    >
        <UserRound :size="20" aria-hidden="true" />
        <span class="sr-only sm:not-sr-only">{{
            auth.signedIn ? "Account" : "Sign in"
        }}</span>
    </router-link>
</template>

<script setup lang="ts">
import { UserRound } from "@lucide/vue";
import { useAuth } from "../../store/useAuth";

// Hidden (but holding its space) until the session check settles, so the
// header never flashes "Sign in" at a customer who is already signed in.
const auth = useAuth();
</script>
