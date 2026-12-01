<template>
    <dl class="grid gap-x-6 gap-y-3 text-[0.95rem] sm:grid-cols-2">
        <div v-for="row in rows" :key="row.label">
            <dt class="text-sm text-ink-soft">{{ row.label }}</dt>
            <dd class="font-medium break-words">{{ row.value }}</dd>
        </div>
    </dl>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { useCart } from "../../store/useCart";

const store = useCart();

const rows = computed(() => {
    const { firstName, lastName, address, zipcode, city, state, email } =
        store.getCustomerDetails;

    return [
        { label: "Name", value: `${firstName} ${lastName}` },
        { label: "Email", value: email },
        { label: "Address", value: address },
        { label: "Postcode and city", value: `${zipcode} ${city}` },
        { label: "County / state", value: state },
    ];
});
</script>
