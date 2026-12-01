<template>
    <base-page-title title="Checkout"
        >Guest checkout in two steps. Payments run in Stripe test
        mode.</base-page-title
    >
    <OrderCheckout />
</template>

<script setup lang="ts">
import BasePageTitle from "../components/base/BasePageTitle.vue";
import OrderCheckout from "../components/Checkout/OrderCheckout.vue";
</script>
