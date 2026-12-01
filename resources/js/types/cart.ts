import type { Product } from "./api";

/** The product fields the cart needs; the API product is a superset. */
export type CartProduct = Pick<Product, "id" | "slug" | "name" | "price"> &
    Partial<Product>;

export type CartLine = CartProduct & { quantity: number };

export interface Customer {
    firstName: string;
    lastName: string;
    address: string;
    zipcode: string;
    city: string;
    state: string;
    email: string;
}

/** What `/api/purchase` accepts per line. Prices are never sent. */
export interface OrderLine {
    id: number;
    quantity: number;
}
