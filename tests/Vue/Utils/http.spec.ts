import axios, { AxiosError } from "axios";

import {
    ensureCsrfCookie,
    resolveRedirect,
    toRequestFailure,
} from "../../../resources/js/utils/http";
import { axiosError } from "../Auth/fixtures";

afterEach(() => vi.restoreAllMocks());

test("asks Sanctum for the CSRF cookie", async () => {
    const get = vi.spyOn(axios, "get").mockResolvedValue({});

    await ensureCsrfCookie();

    expect(get).toHaveBeenCalledWith("/sanctum/csrf-cookie");
});

describe("toRequestFailure", () => {
    test("a single validation error becomes the summary", () => {
        const failure = toRequestFailure(
            axiosError(422, {
                message: "ignored",
                errors: { email: ["Email or password is incorrect."] },
            }),
        );

        expect(failure).toEqual({
            status: 422,
            message: "Email or password is incorrect.",
            fields: { email: ["Email or password is incorrect."] },
        });
    });

    test("several validation errors are counted", () => {
        const failure = toRequestFailure(
            axiosError(422, {
                errors: { email: ["Taken."], password: ["Too short."] },
            }),
        );

        expect(failure.message).toBe(
            "Fix the 2 highlighted fields to continue.",
        );
        expect(Object.keys(failure.fields)).toEqual(["email", "password"]);
    });

    test("a 422 without usable errors falls back to the message", () => {
        expect(
            toRequestFailure(axiosError(422, { message: "Nope.", errors: "x" }))
                .message,
        ).toBe("Nope.");
        expect(toRequestFailure(axiosError(422, null)).message).toBe(
            "Check the form and try again.",
        );
    });

    test("throttling says how long to wait", () => {
        expect(
            toRequestFailure(axiosError(429, {}, { "retry-after": "42" }))
                .message,
        ).toBe("Too many attempts. Try again in 42 seconds.");
        expect(toRequestFailure(axiosError(429)).message).toBe(
            "Too many attempts. Wait a minute and try again.",
        );
    });

    test("an expired session, a server error and no connection", () => {
        expect(toRequestFailure(axiosError(419)).message).toBe(
            "Your session expired. Try again.",
        );
        expect(toRequestFailure(axiosError(500)).message).toBe(
            "Something went wrong on our side. Try again in a moment.",
        );
        expect(toRequestFailure(new AxiosError("Network Error"))).toEqual({
            status: null,
            message:
                "Couldn't reach the shop. Check your connection and try again.",
            fields: {},
        });
        expect(toRequestFailure(new Error("boom")).status).toBeNull();
    });
});

describe("resolveRedirect", () => {
    test.each([
        [undefined, { spa: "/account" }],
        ["/checkout", { spa: "/checkout" }],
        ["https://evil.example", { spa: "/account" }],
        ["//evil.example", { spa: "/account" }],
        ["/\\evil.example", { spa: "/account" }],
        [["/checkout"], { spa: "/account" }],
        [
            "/auth/email/verify/7/abc?signature=x",
            { server: "/auth/email/verify/7/abc?signature=x" },
        ],
    ])("%j → %j", (value, expected) => {
        expect(resolveRedirect(value)).toEqual(expected);
    });

    test("uses the given fallback", () => {
        expect(resolveRedirect(null, "/")).toEqual({ spa: "/" });
    });
});
