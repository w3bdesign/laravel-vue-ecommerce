<template>
    <form-kit
        type="password"
        :name="name"
        :label="label"
        :autocomplete="`${purpose}-password`"
        :validation="validation"
        :help="help"
        validation-visibility="blur"
        inner-class="relative"
        input-class="pr-20"
        spellcheck="false"
        autocapitalize="none"
    >
        <template #suffix="context">
            <button
                type="button"
                class="absolute top-1/2 right-1 inline-flex min-h-9 -translate-y-1/2 items-center gap-1.5 rounded-tag px-2.5 text-sm font-semibold text-ink-soft hover:bg-shelf hover:text-ink"
                :aria-label="visible ? 'Hide password' : 'Show password'"
                @click="toggle(context.node)"
            >
                <EyeOff v-if="visible" :size="16" aria-hidden="true" />
                <Eye v-else :size="16" aria-hidden="true" />
                {{ visible ? "Hide" : "Show" }}
            </button>
        </template>
    </form-kit>
</template>

<script setup lang="ts">
import { shallowRef } from "vue";
import type { FormKitNode } from "@formkit/core";
import { Eye, EyeOff } from "@lucide/vue";

const { validation = "required", help = undefined } = defineProps<{
    name: string;
    label: string;
    /** Sets autocomplete to current-password or new-password for password managers. */
    purpose: "current" | "new";
    validation?: string;
    help?: string;
}>();

const visible = shallowRef(false);

/** Swap the input between password and text so the customer can check what they typed. */
const toggle = (node: FormKitNode) => {
    visible.value = !visible.value;
    node.props.type = visible.value ? "text" : "password";
};
</script>
