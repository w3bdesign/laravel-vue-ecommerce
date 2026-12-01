export interface NavLink {
    label: string;
    to: string;
}

export const navLinks: NavLink[] = [
    { label: "Home", to: "/" },
    { label: "All laptops", to: "/products" },
    { label: "Aisles", to: "/categories" },
];

export const repositoryUrl =
    "https://github.com/w3bdesign/laravel-vue-ecommerce";
