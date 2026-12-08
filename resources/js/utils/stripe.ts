import { loadStripe, type Stripe } from "@stripe/stripe-js";

let stripePromise: Promise<Stripe | null> | undefined;

/**
 * The page's one Stripe instance. Each loadStripe() call creates another
 * instance with its own hidden controller iframe, so calling it on every
 * checkout mount kept adding iframes. A failed load is not cached, so the
 * next visit can retry.
 */
export const getStripe = (): Promise<Stripe | null> =>
    (stripePromise ??= loadStripe(import.meta.env.VITE_STRIPE_KEY).catch(
        (error: unknown) => {
            stripePromise = undefined;
            throw error;
        },
    ));
