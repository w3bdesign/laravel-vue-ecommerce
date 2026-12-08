import { AxiosError, AxiosHeaders, type AxiosResponse } from "axios";

import type { User } from "../../../resources/js/types/api";

export const kari: User = {
    id: 7,
    name: "Kari Nordmann",
    email: "kari@example.com",
    emailVerified: true,
};

/** An AxiosError carrying a Laravel-style response. */
export const axiosError = (
    status: number,
    data: unknown = {},
    headers: Record<string, string> = {},
) => {
    const config = { headers: new AxiosHeaders() };
    const response: AxiosResponse<unknown> = {
        status,
        statusText: "",
        headers,
        config,
        data,
    };
    return new AxiosError(
        "Request failed",
        "ERR_BAD_REQUEST",
        config,
        null,
        response,
    );
};
