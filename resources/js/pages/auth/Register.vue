<template>
    <AuthPanel title="Create account">
        <template #lead
            >Keep every order in one place. It takes three fields.</template
        >

        <FormAlert :message="error" />

        <form-kit
            type="form"
            :actions="false"
            :incomplete-message="false"
            @submit="submit"
        >
            <form-kit
                type="text"
                name="name"
                label="Name"
                autocomplete="name"
                validation="required|length:1,255"
                validation-visibility="blur"
            />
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
                help="We'll send a link to confirm it."
            />
            <PasswordField
                name="password"
                label="Password"
                autocomplete="new-password"
                validation="required|length:8,72"
                help="At least 8 characters. A few random words work well."
            />

            <base-button type="submit" size="lg" block :disabled="busy">
                <LoaderCircle
                    v-if="busy"
                    :size="18"
                    class="animate-spin"
                    aria-hidden="true"
                />
                {{ busy ? "Creating account…" : "Create account" }}
            </base-button>
        </form-kit>

        <p class="mt-5 text-sm text-ink-soft">
            Checked out as a guest before? Your email already has an account.
            <router-link to="/forgot-password" class="font-semibold"
                >Set a password</router-link
            >
            to claim it and see those orders.
        </p>

        <template #footer>
            Already have an account?
            <router-link
                :to="{ path: '/login', query: route.query }"
                class="font-semibold"
                >Sign in</router-link
            >
        </template>

        <template #demo>
            Demo shop: use a password you don't use anywhere else. Running
            locally, the confirmation email is written to
            <code class="text-[0.85em] text-ink">storage/logs/laravel.log</code
            >.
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
import { useAfterSignIn } from "../../composables/useAfterSignIn";
import { useAuthForm } from "../../composables/useAuthForm";
import { useAuth, type Registration } from "../../store/useAuth";

const route = useRoute();
const auth = useAuth();
const afterSignIn = useAfterSignIn();

const { busy, error, submit } = useAuthForm<Registration>(async (details) => {
    await auth.register(details);
    await afterSignIn();
});
</script>
