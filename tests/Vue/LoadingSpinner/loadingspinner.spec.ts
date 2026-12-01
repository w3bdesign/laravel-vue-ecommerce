import "@testing-library/jest-dom/vitest";
import { render, screen } from "@testing-library/vue";

import BaseLoadingSpinner from "../../../resources/js/components/base/BaseLoadingSpinner.vue";

test("announces the default label with four placeholder cards", () => {
    const { container } = render(BaseLoadingSpinner);

    expect(screen.getByRole("status")).toHaveTextContent(
        "Loading products ...",
    );
    expect(container.querySelectorAll(".animate-pulse")).toHaveLength(4);
});

test("accepts a custom label and card count", () => {
    const { container } = render(BaseLoadingSpinner, {
        props: { label: "Loading aisles ...", count: 2 },
    });

    expect(screen.getByRole("status")).toHaveTextContent("Loading aisles ...");
    expect(container.querySelectorAll(".animate-pulse")).toHaveLength(2);
});
