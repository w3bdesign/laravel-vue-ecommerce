import { nextTick, shallowRef } from "vue";
import type { FormKitNode } from "@formkit/core";

import { toRequestFailure } from "../utils/http";

/** The parts of a FormKit form node this composable touches. */
export type FormNode = Pick<FormKitNode, "props" | "clearErrors" | "setErrors">;

interface Options {
    /** Attach server validation messages to their fields (default true). */
    fieldErrors?: boolean;
}

/**
 * Submit state for an auth form: a busy flag for the button, one summary
 * message for the alert, server errors mapped onto FormKit fields, and focus
 * moved to the first field that needs fixing.
 */
export const useAuthForm = <T>(
    action: (data: T) => Promise<unknown>,
    { fieldErrors = true }: Options = {},
) => {
    const busy = shallowRef(false);
    const error = shallowRef<string | null>(null);

    const run = async (data: T, node: FormNode): Promise<void> => {
        busy.value = true;
        error.value = null;
        node.clearErrors(true);

        try {
            await action(data);
        } catch (error_) {
            const failure = toRequestFailure(error_);
            error.value = failure.message;

            if (fieldErrors && Object.keys(failure.fields).length > 0) {
                node.setErrors([], failure.fields);
                await nextTick();
                // First field, in page order, that the server rejected.
                const form = node.props.id
                    ? document.getElementById(node.props.id)
                    : null;
                const inputs =
                    form?.querySelectorAll<HTMLInputElement>("input[name]") ??
                    [];
                [...inputs]
                    .find((input) => input.name in failure.fields)
                    ?.focus();
            }
        } finally {
            busy.value = false;
        }
    };

    // Not returned to FormKit on purpose: FormKit disables every input while a
    // submit promise is pending, which would stop focus reaching the field
    // that needs fixing. The submit button is disabled via `busy` instead.
    const submit = (data: T, node: FormNode): void => {
        if (!busy.value) {
            void run(data, node);
        }
    };

    return { busy, error, submit };
};
