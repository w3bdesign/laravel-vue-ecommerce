<template>
    <BasePageTitle title="Checkout"
        >Guest checkout in two steps. Payments run in Stripe test
        mode.</BasePageTitle
    >
    <OrderCheckout />
</template>

<script setup lang="ts">
import BasePageTitle from "../components/base/BasePageTitle.vue";
import OrderCheckout from "../components/Checkout/OrderCheckout.vue";
</script>
