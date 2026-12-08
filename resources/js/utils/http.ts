import axios from "axios";

/** Laravel validation errors keyed by field, e.g. `{ email: ["…"] }`. */
export type FieldErrors = Record<string, string[]>;

export interface RequestFailure {
    status: number | null;
    /** One sentence for the form's error summary. */
    message: string;
    fields: FieldErrors;
}

/** Sanctum sets the XSRF-TOKEN cookie that axios echoes back on writes. */
export const ensureCsrfCookie = () => axios.get("/sanctum/csrf-cookie");

const isFieldErrors = (value: unknown): value is FieldErrors =>
    typeof value === "object" &&
    value !== null &&
    Object.values(value).every(
        (messages) =>
            Array.isArray(messages) &&
            messages.every((message) => typeof message === "string"),
    );

const retryMessage = (retryAfter: unknown): string => {
    const seconds = Number(retryAfter);
    return Number.isFinite(seconds) && seconds > 0
        ? `Too many attempts. Try again in ${seconds} seconds.`
        : "Too many attempts. Wait a minute and try again.";
};

/** Turn whatever axios threw into something a form can show. */
export const toRequestFailure = (error: unknown): RequestFailure => {
    if (!axios.isAxiosError<{ message?: string; errors?: unknown }>(error)) {
        return {
            status: null,
            message: "Something went wrong. Try again.",
            fields: {},
        };
    }

    const response = error.response;
    if (!response) {
        return {
            status: null,
            message:
                "Couldn't reach the shop. Check your connection and try again.",
            fields: {},
        };
    }

    const { status, data, headers } = response;
    const fields = isFieldErrors(data?.errors) ? data.errors : {};

    if (status === 429) {
        return {
            status,
            message: retryMessage(headers["retry-after"]),
            fields,
        };
    }
    if (status === 419) {
        return {
            status,
            message: "Your session expired. Try again.",
            fields,
        };
    }
    if (status === 422) {
        const count = Object.keys(fields).length;
        return {
            status,
            message:
                count > 1
                    ? `Fix the ${count} highlighted fields to continue.`
                    : (Object.values(fields)[0]?.[0] ??
                      data?.message ??
                      "Check the form and try again."),
            fields,
        };
    }

    return {
        status,
        message: "Something went wrong on our side. Try again in a moment.",
        fields,
    };
};

/**
 * Where to go after signing in. Only same-site paths are honoured, so a
 * crafted `?redirect=` can't bounce a customer to another site. Server paths
 * (the emailed verification link) need a full page load; SPA paths don't.
 */
export const resolveRedirect = (
    value: unknown,
    fallback = "/account",
): { spa: string } | { server: string } => {
    if (
        typeof value !== "string" ||
        !value.startsWith("/") ||
        value.startsWith("//") ||
        value.includes("\\")
    ) {
        return { spa: fallback };
    }

    return value.startsWith("/auth/") ? { server: value } : { spa: value };
};
