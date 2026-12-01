import "@testing-library/jest-dom/vitest";
import { render, screen } from "@testing-library/vue";

import NotFound from "../../../resources/js/pages/NotFound.vue";
import { RouterLink } from "../helpers";

test("explains the page is missing and links back to the shop", () => {
    render(NotFound, {
        global: { components: { "router-link": RouterLink } },
    });

    expect(
        screen.getByRole("heading", {
            level: 1,
            name: "This aisle doesn't exist",
        }),
    ).toBeInTheDocument();
    expect(
        screen.getByRole("link", { name: "Back to the shop" }),
    ).toBeInTheDocument();
    expect(document.title).toBe("Not found · Hyllekant");
});
