<template>
    <base-table
        tableTitle="Customer details"
        :tableHeaders="['Name', 'Address', 'Zipcode', 'City', 'State', 'Email']"
        :tableData="tableData"
    />
</template>

<script setup>
import { computed } from "vue";
import { useCart } from "../../store/useCart";

const store = useCart();

// Computed so the table updates once the customer saves the order form.
const tableData = computed(() => {
    const { firstName, lastName, address, zipcode, city, state, email } =
        store.getCustomerDetails;

    return [`${firstName} ${lastName}`, address, zipcode, city, state, email];
});
</script>
