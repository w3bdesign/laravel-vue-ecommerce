<template>
    <div
        v-if="!quantity"
        class="mx-auto max-w-xl border border-rule bg-tag p-8 text-center"
    >
        <h2 class="text-2xl font-bold">Cart is currently empty</h2>
        <p class="mt-2 text-ink-soft">
            Add a laptop from the shelf to start a test order.
        </p>
        <base-button to="/products" variant="secondary" class="mt-6"
            >Browse laptops</base-button
        >
    </div>

    <div v-else class="grid gap-8 lg:grid-cols-12 lg:items-start">
        <div class="space-y-6 lg:col-span-7">
            <section
                aria-labelledby="details-heading"
                class="border border-rule bg-tag p-5 sm:p-6"
            >
                <div class="mb-5 flex items-center justify-between gap-4">
                    <h2
                        id="details-heading"
                        class="flex items-center gap-3 font-expanded text-lg font-black"
                    >
                        <span :class="stepBadge(hasDetails)" aria-hidden="true">
                            <Check v-if="hasDetails" :size="16" />
                            <template v-else>1</template>
                        </span>
                        Your details
                    </h2>
                    <base-button
                        v-if="hasDetails"
                        variant="outline"
                        size="sm"
                        @click="store.clearCustomer()"
                        >Edit</base-button
                    >
                </div>
                <CustomerDetails v-if="hasDetails" />
                <OrderForm v-else />
            </section>

            <section
                aria-labelledby="payment-heading"
                class="border bg-tag p-5 sm:p-6"
                :class="hasDetails ? 'border-ink' : 'border-rule'"
            >
                <h2
                    id="payment-heading"
                    class="mb-5 flex items-center gap-3 font-expanded text-lg font-black"
                >
                    <span :class="stepBadge(false)" aria-hidden="true">2</span>
                    Stripe payment
                </h2>
                <p v-if="!hasDetails" class="text-ink-soft">
                    Save your details to unlock payment.
                </p>

                <div v-show="hasDetails" class="space-y-4">
                    <FakeVisaDetails />
                    <div>
                        <span
                            id="card-label"
                            class="mb-1.5 block text-sm font-semibold"
                            >Card</span
                        >
                        <div
                            id="card-element"
                            ref="cardElement"
                            aria-labelledby="card-label"
                            class="rounded-tag border border-ink-faint bg-tag px-3.5 py-3.5 transition-shadow [&.StripeElement--focus]:border-ink [&.StripeElement--focus]:shadow-[0_0_0_2px_var(--color-ink)] [&.StripeElement--invalid]:border-signal"
                        />
                    </div>

                    <p
                        v-if="orderError"
                        role="alert"
                        class="border border-signal bg-signal/5 px-4 py-3 text-sm font-medium text-signal-deep"
                    >
                        {{ orderError }}
                    </p>

                    <base-button
                        size="lg"
                        block
                        :disabled="processing"
                        @click="checkout"
                    >
                        <LoaderCircle
                            v-if="processing"
                            :size="18"
                            class="animate-spin"
                            aria-hidden="true"
                        />
                        {{
                            processing
                                ? "Processing payment…"
                                : `Submit order · ${formatPrice(total)}`
                        }}
                    </base-button>
                </div>
            </section>
        </div>

        <div class="order-first lg:order-none lg:sticky lg:top-6 lg:col-span-5">
            <CartSummary />
        </div>
    </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, useTemplateRef } from "vue";
import { storeToRefs } from "pinia";
import { useRouter } from "vue-router";
import {
    loadStripe,
    type Stripe,
    type StripeCardElement,
} from "@stripe/stripe-js";
import axios, { type AxiosError } from "axios";
import { Check, LoaderCircle } from "@lucide/vue";

import BaseButton from "../base/BaseButton.vue";
import CartSummary from "./CartSummary.vue";
import CustomerDetails from "./CustomerDetails.vue";
import FakeVisaDetails from "./FakeVisaDetails.vue";
import OrderForm from "./OrderForm.vue";
import { useCart } from "../../store/useCart";
import { formatPrice } from "../../utils/functions";
import type { Order } from "../../types/api";

const store = useCart();
const router = useRouter();
const {
    getCartQuantity: quantity,
    getCartTotal: total,
    getCustomerDetails: customer,
} = storeToRefs(store);

const hasDetails = computed(() => Boolean(customer.value.firstName));
const processing = ref(false);
const orderError = ref("");
const cardElement = useTemplateRef<HTMLElement>("cardElement");

let stripe: Stripe | null = null;
let card: StripeCardElement | undefined;

const stepBadge = (done: boolean) =>
    [
        "grid size-7 place-content-center font-condensed text-base font-black",
        done ? "bg-ok text-white" : "bg-ink text-white",
    ].join(" ");

onMounted(async () => {
    if (!cardElement.value) {
        return;
    }

    stripe = await loadStripe(import.meta.env.VITE_STRIPE_KEY);
    if (!stripe) {
        return;
    }
    card = stripe.elements().create("card", {
        style: {
            base: {
                color: "#141516",
                fontFamily: "system-ui, sans-serif",
                fontSize: "16px",
                "::placeholder": { color: "#6b6f73" },
            },
            invalid: { color: "#b8170f" },
        },
    });
    card.mount(cardElement.value);
});

const errorMessage = (error: AxiosError<{ message?: string }>) =>
    error.response?.status === 422
        ? "Some order details were rejected. Check your details and cart, then try again."
        : (error.response?.data?.message ??
          "The payment could not be completed. Please try again.");

const checkout = async () => {
    const { firstName, lastName, address, zipcode, city, state, email } =
        customer.value;

    processing.value = true;
    orderError.value = "";

    try {
        if (!stripe || !card) {
            throw new Error(
                "The payment form is still loading. Please try again.",
            );
        }

        const { paymentMethod, error } = await stripe.createPaymentMethod({
            type: "card",
            card,
            billing_details: {
                name: `${firstName} ${lastName}`,
                email,
                address: { line1: address, city, state, postal_code: zipcode },
            },
        });

        if (error || !paymentMethod?.id) {
            throw new Error(
                error?.message ?? "Check the card details and try again.",
            );
        }

        const { data } = await axios.post<Order>("/api/purchase", {
            ...customer.value,
            cart: store.orderLines,
            payment_method_id: paymentMethod.id,
        });

        store.saveOrder(data);
        store.clearCart();
        store.clearCustomer();
        router.push("/success");
    } catch (error) {
        if (axios.isAxiosError<{ message?: string }>(error) && error.response) {
            orderError.value = errorMessage(error);
        } else {
            orderError.value =
                error instanceof Error
                    ? error.message
                    : "The payment could not be completed. Please try again.";
        }
    } finally {
        processing.value = false;
    }
};
</script>
