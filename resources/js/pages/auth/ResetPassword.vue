<template>
    <AuthPanel title="Choose a new password">
        <template #lead>You'll be signed in straight after.</template>

        <FormAlert :message="error" />

        <form-kit
            type="form"
            :actions="false"
            :incomplete-message="false"
            :value="{ email: initialEmail }"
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
                label="New password"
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
                {{ busy ? "Saving…" : "Save password and sign in" }}
            </base-button>
        </form-kit>

        <template #footer>
            Link expired?
            <router-link to="/forgot-password" class="font-semibold"
                >Request a new one</router-link
            >
        </template>
    </AuthPanel>
</template>

<script setup lang="ts">
import { useRoute, useRouter } from "vue-router";
import { LoaderCircle } from "@lucide/vue";

import AuthPanel from "../../components/Auth/AuthPanel.vue";
import FormAlert from "../../components/Auth/FormAlert.vue";
import PasswordField from "../../components/Auth/PasswordField.vue";
import BaseButton from "../../components/base/BaseButton.vue";
import { useAuthForm } from "../../composables/useAuthForm";
import { useAuth } from "../../store/useAuth";

const route = useRoute();
const router = useRouter();
const auth = useAuth();

const initialEmail =
    typeof route.query.email === "string" ? route.query.email : "";

const { busy, error, submit } = useAuthForm<{
    email: string;
    password: string;
}>(async ({ email, password }) => {
    await auth.resetPassword({
        token: String(route.params.token),
        email,
        password,
    });
    await router.replace({ path: "/account", query: { reset: "1" } });
});
</script>
