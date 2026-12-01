import { fireEvent, render } from "@testing-library/vue";
import useSWRV from "swrv";

import SingleProduct from "../../../resources/js/components/Products/SingleProduct.vue";
import { useCart } from "../../../resources/js/store/useCart";
import formatPrice from "../../../resources/js/utils/functions";

vi.mock("swrv", () => ({
    default: vi.fn(),
}));

// Mock the useCart function
vi.mock("@/store/useCart", () => {
    const addToCartMock = vi.fn();
    return {
        useCart: vi.fn(() => ({ addToCart: addToCartMock })),
    };
});

// Mock the useRoute function
vi.mock("vue-router", () => ({
    useRoute: vi.fn(() => ({
        params: {
            slug: "product-1",
        },
    })),
}));

const useRouterLink = {
    template: "<a><slot></slot></a>",
};

/**
 * Test case to verify the 'Add to Cart' functionality.
 *
 * @name Verify 'Add to Cart' functionality
 * @function
 * @async
 * @memberof module:tests
 *
 * @description
 * The test case does the following:
 * 1. Mocks the `useSWRV` hook to return the product data.
 * 2. Mocks the `useCart` store to use a Vitest mock function as the `addToCart` method.
 * 3. Renders the `SingleProduct` component with the necessary global components.
 * 4. Verifies the product information is displayed.
 * 5. Clicks the 'Add To Cart' button.
 * 6. Verifies that the `addToCart` method in the store is called with the correct product.
 *
 * @returns {void}
 */
test("Verify 'Add to Cart' functionality", async () => {
    const product = {
        id: 1,
        name: "Product 1",
        price: 100,
        slug: "product-1",
        imageUrl: "image1.jpg",
        description: "Sample description",
    };
    useSWRV.mockReturnValue({ data: product, error: null });

    const addToCartMock = vi.fn();
    useCart.mockReturnValue({
        addToCart: addToCartMock,
    });

    const { getByText } = render(SingleProduct, {
        global: {
            components: {
                "router-link": useRouterLink,
            },
        },
    });

    // Verify product information is displayed
    expect(getByText(product.name)).toBeInTheDocument();
    expect(
        getByText(formatPrice(product.price).replace(/\s/g, " ")),
    ).toBeInTheDocument();
    expect(getByText(product.description)).toBeInTheDocument();

    // Click the 'Add To Cart' button
    const addToCartButton = getByText("Add To Cart");
    await fireEvent.click(addToCartButton);

    // Verify that the `addToCart` method in the store is called with the correct product
    expect(addToCartMock).toHaveBeenCalledTimes(1);
    expect(addToCartMock).toHaveBeenCalledWith({ item: product });
});
