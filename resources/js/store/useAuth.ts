import axios from "axios";
import { defineStore } from "pinia";

import type { User } from "../types/api";
import { ensureCsrfCookie } from "../utils/http";

export interface Credentials {
    email: string;
    password: string;
    remember?: boolean;
}

export interface Registration {
    name: string;
    email: string;
    password: string;
}

export interface PasswordReset {
    token: string;
    email: string;
    password: string;
}

interface AuthState {
    user: User | null;
    /** True once the session has been checked against /api/user. */
    ready: boolean;
}

let pending: Promise<User | null> | null = null;

/**
 * The signed-in customer. Deliberately not persisted: the session cookie is
 * the source of truth, and /api/user is asked once per page load.
 */
export const useAuth = defineStore("auth", {
    state: (): AuthState => ({ user: null, ready: false }),
    getters: {
        signedIn: (state): boolean => state.user !== null,
    },
    actions: {
        async fetchUser(): Promise<User | null> {
            try {
                const { data } = await axios.get<User>("/api/user");
                this.user = data;
            } catch (error) {
                if (
                    !axios.isAxiosError(error) ||
                    error.response?.status !== 401
                ) {
                    throw error;
                }
                this.user = null;
            } finally {
                this.ready = true;
            }
            return this.user;
        },

        /** Resolve the session once; concurrent callers share the request. */
        ensureLoaded(): Promise<User | null> {
            if (this.ready) {
                return Promise.resolve(this.user);
            }
            pending ??= this.fetchUser().finally(() => {
                pending = null;
            });
            return pending;
        },

        async login(credentials: Credentials): Promise<User | null> {
            await ensureCsrfCookie();
            await axios.post("/auth/login", credentials);
            return this.fetchUser();
        },

        async register(details: Registration): Promise<User | null> {
            await ensureCsrfCookie();
            await axios.post("/auth/register", details);
            return this.fetchUser();
        },

        async logout(): Promise<void> {
            await ensureCsrfCookie();
            await axios.post("/auth/logout");
            this.user = null;
        },

        /** Resolves with the (deliberately non-committal) server message. */
        async forgotPassword(email: string): Promise<string> {
            await ensureCsrfCookie();
            const { data } = await axios.post<{ message: string }>(
                "/auth/forgot-password",
                { email },
            );
            return data.message;
        },

        /** Sets the new password, then signs straight in with it. */
        async resetPassword(reset: PasswordReset): Promise<User | null> {
            await ensureCsrfCookie();
            await axios.post("/auth/reset-password", reset);
            return this.login({ email: reset.email, password: reset.password });
        },

        async resendVerification(): Promise<void> {
            await ensureCsrfCookie();
            await axios.post("/auth/email/verification-notification");
        },
    },
});
