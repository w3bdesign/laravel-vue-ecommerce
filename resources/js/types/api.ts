/**
 * Shapes returned by the JSON API. Keep these in step with
 * app/Http/Resources/*Resource.php (resources are served without a `data` wrapper).
 */

export type Specs = Record<string, string>;

export interface Category {
    id: number;
    name: string;
    slug: string;
    /** Present when the controller loads `withCount('products')`. */
    products_count?: number;
    /** Present when the controller eager-loads products. */
    products?: Product[];
}

export interface Product {
    id: number;
    name: string;
    slug: string;
    description: string;
    imageUrl: string;
    /** Whole currency units. */
    price: number;
    specs: Specs;
    /** Present when the controller eager-loads categories. */
    categories?: Category[];
}

export interface OrderProduct {
    id: number;
    name: string;
    slug: string;
    imageUrl: string;
    quantity: number;
    /** Whole currency units, as charged. */
    unit_price: number;
}

export interface Order {
    id: number;
    transaction_id: string;
    /** Minor units (øre / cents). */
    total: number;
    products?: OrderProduct[];
}
