<template>
    <template v-if="user">
        <base-page-title title="Your account">
            Signed in as {{ user.email }}
            <template #actions>
                <base-button
                    variant="outline"
                    :disabled="signingOut"
                    @click="signOut"
                >
                    <LogOut :size="18" aria-hidden="true" />
                    {{ signingOut ? "Signing out…" : "Sign out" }}
                </base-button>
            </template>
        </base-page-title>

        <p
            v-if="signOutError"
            role="alert"
            class="mb-6 border border-signal bg-signal/5 px-4 py-3 text-sm font-medium text-signal-deep"
        >
            Couldn't sign out. {{ signOutError }}
        </p>

        <p
            v-if="notice"
            role="status"
            class="mb-6 flex items-center gap-2 border border-ok bg-ok/5 px-4 py-3 text-sm font-medium text-ok"
        >
            <CircleCheck :size="18" aria-hidden="true" />
            {{ notice }}
        </p>

        <div class="grid gap-8 lg:grid-cols-12 lg:items-start">
            <div class="space-y-6 lg:col-span-4">
                <section
                    v-if="!user.emailVerified"
                    aria-labelledby="verify-heading"
                    class="border border-ink bg-tag p-5 sm:p-6"
                >
                    <h2
                        id="verify-heading"
                        class="font-expanded text-lg font-black"
                    >
                        Confirm your email
                    </h2>
                    <p class="mt-2 text-ink-soft">
                        We sent a link to
                        <strong class="font-semibold text-ink">{{
                            user.email
                        }}</strong>. Open it to unlock your order history.
                    </p>
                    <p
                        role="status"
                        class="text-sm font-medium"
                        :class="resendError ? 'text-signal-deep' : 'text-ok'"
                    >
                        <span v-if="resendMessage" class="mt-3 block">{{
                            resendMessage
                        }}</span>
                    </p>
                    <base-button
                        variant="secondary"
                        class="mt-4"
                        :disabled="resending"
                        @click="resend"
                    >
                        {{ resending ? "Sending…" : "Send the link again" }}
                    </base-button>
                </section>

                <section
                    aria-labelledby="details-heading"
                    class="border border-rule bg-tag p-5 sm:p-6"
                >
                    <h2
                        id="details-heading"
                        class="font-expanded text-lg font-black"
                    >
                        Details
                    </h2>
                    <dl class="mt-4 space-y-3">
                        <div>
                            <dt class="text-sm text-ink-soft">Name</dt>
                            <dd class="font-semibold">{{ user.name }}</dd>
                        </div>
                        <div>
                            <dt class="text-sm text-ink-soft">Email</dt>
                            <dd class="font-semibold break-all">
                                {{ user.email }}
                                <span
                                    class="ml-1 text-sm font-medium whitespace-nowrap"
                                    :class="
                                        user.emailVerified
                                            ? 'text-ok'
                                            : 'text-ink-soft'
                                    "
                                    >{{
                                        user.emailVerified
                                            ? "Confirmed"
                                            : "Not confirmed yet"
                                    }}</span
                                >
                            </dd>
                        </div>
                    </dl>
                </section>
            </div>

            <section aria-labelledby="orders-heading" class="lg:col-span-8">
                <h2
                    id="orders-heading"
                    class="font-expanded text-2xl font-black"
                >
                    Orders
                </h2>

                <p
                    v-if="!user.emailVerified"
                    class="mt-4 border border-rule bg-tag p-5 text-ink-soft"
                >
                    Your orders appear here once your email is confirmed, so
                    nobody else can see them by signing up with your address.
                </p>

                <AccountOrders v-else :user-id="user.id" :email="user.email" />
            </section>
        </div>
    </template>
</template>

<script setup lang="ts">
import { computed, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import { storeToRefs } from "pinia";
import { CircleCheck, LogOut } from "@lucide/vue";

import AccountOrders from "../components/Account/AccountOrders.vue";
import BaseButton from "../components/base/BaseButton.vue";
import BasePageTitle from "../components/base/BasePageTitle.vue";
import { useAuth } from "../store/useAuth";
import { toRequestFailure } from "../utils/http";

const route = useRoute();
const router = useRouter();
const auth = useAuth();
const { user } = storeToRefs(auth);

const notice = computed(() => {
    if (route.query.verified === "1") {
        return "Email confirmed. Your order history is unlocked.";
    }
    if (route.query.reset === "1") {
        return "Password changed. You're signed in.";
    }
    return null;
});

const signingOut = ref(false);
const signOutError = ref<string | null>(null);
const signOut = async () => {
    signingOut.value = true;
    signOutError.value = null;
    try {
        await auth.logout();
        await router.push("/");
    } catch (error) {
        signOutError.value = toRequestFailure(error).message;
    } finally {
        signingOut.value = false;
    }
};

const resending = ref(false);
const resendMessage = ref<string | null>(null);
const resendError = ref(false);
const resend = async () => {
    resending.value = true;
    resendMessage.value = null;
    try {
        await auth.resendVerification();
        resendError.value = false;
        resendMessage.value = "Sent. It can take a minute to arrive.";
    } catch (error) {
        resendError.value = true;
        resendMessage.value = toRequestFailure(error).message;
    } finally {
        resending.value = false;
    }
};
</script>
