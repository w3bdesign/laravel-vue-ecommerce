import { defineStore } from "pinia";

const MAX_QUANTITY = 10;

export const useCart = defineStore("shopState", {
    state: () => ({
        cart: [],
        order: {},
        customer: {},
    }),
    actions: {
        addToCart({ item }) {
            const line = this.cart.find(
                (cartItem) => cartItem.slug === item.slug,
            );

            if (line) {
                line.quantity = Math.min(line.quantity + 1, MAX_QUANTITY);
            } else {
                this.cart.push({ ...item, quantity: 1 });
            }
        },
        setQuantity({ item, quantity }) {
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
        removeProductFromCart({ item }) {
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
        saveCustomerDetails(customer) {
            this.customer = { ...customer };
        },
        saveOrder(order) {
            this.order = order;
        },
    },
    getters: {
        getCartQuantity: (state) =>
            state.cart.reduce((total, product) => total + product.quantity, 0),
        getOrderDetails: (state) => state.order,
        getCartContent: (state) => state.cart,
        getCustomerDetails: (state) => state.customer,
        getCartTotal: (state) =>
            state.cart.reduce(
                (total, product) => total + product.price * product.quantity,
                0,
            ),
        quantityOf: (state) => (slug) =>
            state.cart.find((product) => product.slug === slug)?.quantity ?? 0,
        orderLines: (state) =>
            state.cart.map(({ id, quantity }) => ({ id, quantity })),
    },
    persist: true,
});

export { MAX_QUANTITY };
