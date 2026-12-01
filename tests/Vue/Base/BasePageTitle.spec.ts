import "@testing-library/jest-dom/vitest";
import { render, screen } from "@testing-library/vue";

import BasePageTitle from "../../../resources/js/components/base/BasePageTitle.vue";

test("renders the h1, sets the document title and omits the empty intro", () => {
    const { container } = render(BasePageTitle, {
        props: { title: "All laptops" },
    });

    expect(
        screen.getByRole("heading", { level: 1, name: "All laptops" }),
    ).toBeInTheDocument();
    expect(document.title).toBe("All laptops · Hyllekant");
    expect(container.querySelector("p")).toBeNull();
});

test("renders the intro and actions slots", () => {
    render(BasePageTitle, {
        props: { title: "Aisles" },
        slots: {
            default: "Five aisles.",
            actions: "<button>Reset</button>",
        },
    });

    expect(screen.getByText("Five aisles.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Reset" })).toBeInTheDocument();
});
