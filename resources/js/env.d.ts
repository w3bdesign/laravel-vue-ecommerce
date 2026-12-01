/// <reference types="vite/client" />

import type { AxiosStatic } from "axios";

declare global {
    interface ImportMetaEnv {
        readonly VITE_STRIPE_KEY: string;
        readonly VITE_CASHIER_CURRENCY?: string;
        readonly VITE_CASHIER_CURRENCY_LOCALE?: string;
    }

    interface ImportMeta {
        readonly env: ImportMetaEnv;
    }

    interface Window {
        axios: AxiosStatic;
    }
}

export {};
