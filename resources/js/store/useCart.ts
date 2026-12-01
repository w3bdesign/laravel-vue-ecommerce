import { defineStore } from "pinia";

import type { Order } from "../types/api";
import type { CartLine, CartProduct, Customer, OrderLine } from "../types/cart";

const MAX_QUANTITY = 10;

interface CartState {
    cart: CartLine[];
    /** `{}` until an order is placed (the persisted shape predates TypeScript). */
    order: Partial<Order>;
    customer: Partial<Customer>;
}

export const useCart = defineStore("shopState", {
    state: (): CartState => ({
        cart: [],
        order: {},
        customer: {},
    }),
    actions: {
        addToCart({ item }: { item: CartProduct }) {
            const line = this.cart.find(
                (cartItem) => cartItem.slug === item.slug,
            );

            if (line) {
                line.quantity = Math.min(line.quantity + 1, MAX_QUANTITY);
            } else {
                this.cart.push({ ...item, quantity: 1 });
            }
        },
        setQuantity({
            item,
            quantity,
        }: {
            item: Pick<CartProduct, "slug">;
            quantity: number;
        }) {
            const line = this.cart.find(
                (cartItem) => cartItem.slug === item.slug,
            );

            if (!line) {
                return;
            }

            if (quantity < 1) {
                this.removeProductFromCart({ item });
            } else {
                line.quantity = Math.min(quantity, MAX_QUANTITY);
            }
        },
        removeProductFromCart({ item }: { item: Pick<CartProduct, "slug"> }) {
            this.cart = this.cart.filter(
                (cartItem) => cartItem.slug !== item.slug,
            );
        },
        clearCart() {
            this.cart = [];
        },
        clearCustomer() {
            this.customer = {};
        },
        clearOrder() {
            this.order = {};
        },
        saveCustomerDetails(customer: Partial<Customer>) {
            this.customer = { ...customer };
        },
        saveOrder(order: Order) {
            this.order = order;
        },
    },
    getters: {
        getCartQuantity: (state): number =>
            state.cart.reduce((total, product) => total + product.quantity, 0),
        getOrderDetails: (state): Partial<Order> => state.order,
        getCartContent: (state): CartLine[] => state.cart,
        getCustomerDetails: (state): Partial<Customer> => state.customer,
        getCartTotal: (state): number =>
            state.cart.reduce(
                (total, product) => total + product.price * product.quantity,
                0,
            ),
        quantityOf:
            (state) =>
            (slug: string): number =>
                state.cart.find((product) => product.slug === slug)?.quantity ??
                0,
        orderLines: (state): OrderLine[] =>
            state.cart.map(({ id, quantity }) => ({ id, quantity })),
    },
    persist: true,
});

export { MAX_QUANTITY };
