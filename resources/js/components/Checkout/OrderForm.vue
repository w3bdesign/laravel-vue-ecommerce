<template>
    <form-kit
        type="form"
        :actions="false"
        :value="initialValues"
        :incomplete-message="false"
        @submit="store.saveCustomerDetails"
    >
        <div class="grid gap-x-4 sm:grid-cols-2">
            <form-kit
                v-for="field in fields"
                :key="field.name"
                type="text"
                v-bind="field"
                :outer-class="field.wide ? 'sm:col-span-2' : ''"
                validation-visibility="blur"
            />
        </div>
        <form-kit
            type="submit"
            label="Save details"
            :input-class="buttonClass('secondary', 'lg')"
        />
    </form-kit>
</template>

<script setup lang="ts">
import { useCart } from "../../store/useCart";
import { buttonClass } from "../base/buttonClasses";
import type { Customer } from "../../types/cart";

const store = useCart();

const initialValues = { ...store.getCustomerDetails };

interface Field {
    name: keyof Customer;
    label: string;
    autocomplete: string;
    validation: string;
    type?: "text" | "email";
    inputmode?: string;
    help?: string;
    wide?: boolean;
}

const fields: Field[] = [
    {
        name: "firstName",
        label: "First name",
        autocomplete: "given-name",
        validation: "required|length:1,100",
    },
    {
        name: "lastName",
        label: "Last name",
        autocomplete: "family-name",
        validation: "required|length:1,100",
    },
    {
        name: "address",
        label: "Street address",
        autocomplete: "street-address",
        validation: "required|length:3,255",
        wide: true,
    },
    {
        name: "zipcode",
        label: "Postcode",
        autocomplete: "postal-code",
        inputmode: "numeric",
        validation: "required|length:3,20",
    },
    {
        name: "city",
        label: "City",
        autocomplete: "address-level2",
        validation: "required|length:2,255",
    },
    {
        name: "state",
        label: "County / state",
        autocomplete: "address-level1",
        validation: "required|length:2,255",
    },
    {
        name: "email",
        label: "Email",
        type: "email",
        autocomplete: "email",
        validation: "required|email",
        help: "Used for the order receipt.",
    },
];
</script>
