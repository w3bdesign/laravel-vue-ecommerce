import "@testing-library/jest-dom/vitest";
import { render, screen } from "@testing-library/vue";

import Footer from "../../../resources/js/components/Footer/Footer.vue";
import { repositoryUrl } from "../../../resources/js/data/navigation";
import { RouterLink } from "../helpers";

test("labels the store as a demo and links the source and shows the year", () => {
    render(Footer, {
        global: { components: { RouterLink } },
    });

    expect(screen.getByText(/A demo store\./)).toBeInTheDocument();
    expect(
        screen.getByRole("link", { name: /source on github/i }),
    ).toHaveAttribute("href", repositoryUrl);
    expect(
        screen.queryByRole("link", { name: /credits/i }),
    ).not.toBeInTheDocument();
    expect(
        screen.getByText(`© ${new Date().getFullYear()}`),
    ).toBeInTheDocument();
    expect(screen.getByText("Hyllekant")).toBeInTheDocument();
});
