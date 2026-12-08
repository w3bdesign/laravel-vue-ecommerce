<template>
    <AuthPanel title="Sign in">
        <template #lead>See your orders and check out faster.</template>

        <FormAlert :message="error" />

        <form-kit
            type="form"
            :actions="false"
            :incomplete-message="false"
            @submit="submit"
        >
            <form-kit
                type="email"
                name="email"
                label="Email"
                autocomplete="username"
                inputmode="email"
                autocapitalize="none"
                spellcheck="false"
                validation="required|email"
                validation-visibility="blur"
            />
            <PasswordField
                name="password"
                label="Password"
                autocomplete="current-password"
            />
            <p class="-mt-2 mb-5 text-right text-sm">
                <router-link
                    :to="{ path: '/forgot-password', query: route.query }"
                    class="font-semibold"
                    >Forgot your password?</router-link
                >
            </p>
            <form-kit
                type="checkbox"
                name="remember"
                label="Keep me signed in on this device"
                :value="false"
            />

            <base-button type="submit" size="lg" block :disabled="busy">
                <LoaderCircle
                    v-if="busy"
                    :size="18"
                    class="animate-spin"
                    aria-hidden="true"
                />
                {{ busy ? "Signing in…" : "Sign in" }}
            </base-button>
        </form-kit>

        <template #footer>
            New to Hyllekant?
            <router-link
                :to="{ path: '/register', query: route.query }"
                class="font-semibold"
                >Create an account</router-link
            >
        </template>
    </AuthPanel>
</template>

<script setup lang="ts">
import { useRoute } from "vue-router";
import { LoaderCircle } from "@lucide/vue";

import AuthPanel from "../../components/Auth/AuthPanel.vue";
import FormAlert from "../../components/Auth/FormAlert.vue";
import PasswordField from "../../components/Auth/PasswordField.vue";
import BaseButton from "../../components/base/BaseButton.vue";
import { useAuthForm } from "../../composables/useAuthForm";
import { useAfterSignIn } from "../../composables/useAfterSignIn";
import { useAuth, type Credentials } from "../../store/useAuth";

const route = useRoute();
const auth = useAuth();
const afterSignIn = useAfterSignIn();

// A failed sign-in names neither field, so the message stays in the summary.
const { busy, error, submit } = useAuthForm<Credentials>(
    async (credentials) => {
        await auth.login(credentials);
        await afterSignIn();
    },
    { fieldErrors: false },
);
</script>
