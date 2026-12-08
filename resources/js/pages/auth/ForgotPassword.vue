<template>
    <AuthPanel title="Reset password">
        <template #lead
            >Use the email from your account or from a past checkout.</template
        >

        <div v-if="sent">
            <h2
                ref="sentHeading"
                tabindex="-1"
                class="font-expanded text-lg font-black focus:outline-none"
            >
                Check your inbox
            </h2>
            <output class="mt-2 block text-ink-soft">{{ sent }}</output>
            <p class="mt-2 text-ink-soft">
                The link works for 60 minutes. Nothing there? Check spam, or
                <button
                    type="button"
                    class="font-semibold text-ink hover:text-signal-deep"
                    @click="sent = null"
                >
                    <span class="underline underline-offset-2"
                        >try another email</span
                    ></button
                >.
            </p>
        </div>

        <template v-else>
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
                    autocomplete="email"
                    inputmode="email"
                    autocapitalize="none"
                    spellcheck="false"
                    validation="required|email"
                    validation-visibility="blur"
                />

                <BaseButton type="submit" size="lg" block :disabled="busy">
                    <LoaderCircle
                        v-if="busy"
                        :size="18"
                        class="animate-spin"
                        aria-hidden="true"
                    />
                    {{ busy ? "Sending link…" : "Email me a reset link" }}
                </BaseButton>
            </form-kit>
        </template>

        <template #footer>
            Remembered it?
            <RouterLink
                :to="{ path: '/login', query: route.query }"
                class="font-semibold"
                >Back to sign in</RouterLink
            >
        </template>

        <template #demo>
            Demo shop: emails only arrive if the server has mail set up. Running
            locally, they're written to
            <code class="text-[0.85em] text-ink">storage/logs/laravel.log</code
            >.
        </template>
    </AuthPanel>
</template>

<script setup lang="ts">
import { nextTick, shallowRef, useTemplateRef } from "vue";
import { useRoute } from "vue-router";
import { LoaderCircle } from "@lucide/vue";

import AuthPanel from "../../components/Auth/AuthPanel.vue";
import FormAlert from "../../components/Auth/FormAlert.vue";
import BaseButton from "../../components/base/BaseButton.vue";
import { useAuthForm } from "../../composables/useAuthForm";
import { useAuth } from "../../store/useAuth";

const route = useRoute();
const auth = useAuth();
const sent = shallowRef<string | null>(null);
const sentHeading = useTemplateRef<HTMLHeadingElement>("sentHeading");

const { busy, error, submit } = useAuthForm<{ email: string }>(
    async ({ email }) => {
        sent.value = await auth.forgotPassword(email);
        // The form (and its focused button) is gone; move focus to the result.
        await nextTick();
        sentHeading.value?.focus();
    },
);
</script>
