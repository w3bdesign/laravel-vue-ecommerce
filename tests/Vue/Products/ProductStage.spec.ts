import "@testing-library/jest-dom/vitest";
import { fireEvent, render, screen } from "@testing-library/vue";

import ProductStage from "../../../resources/js/components/Products/ProductStage.vue";

const backdrop = () => screen.queryByTestId("stage-backdrop");

test("shows the whole photo over a decorative blurred copy", () => {
    render(ProductStage, { props: { src: "/a.jpg", alt: "Aurora" } });

    const photo = screen.getByRole("img", { name: "Aurora" });
    expect(photo).toHaveClass("object-contain");
    expect(photo).toHaveAttribute("loading", "lazy");
    expect(backdrop()).toHaveAttribute("src", "/a.jpg");
    expect(backdrop()).toHaveAttribute("alt", "");
    expect(backdrop()).toHaveAttribute("loading", "lazy");
});

test("loads the backdrop eagerly alongside an eager photo", () => {
    render(ProductStage, { props: { src: "/a.jpg", alt: "A", eager: true } });

    expect(screen.getByRole("img", { name: "A" })).toHaveAttribute(
        "loading",
        "eager",
    );
    expect(backdrop()).toHaveAttribute("loading", "eager");
});

test("drops the backdrop when there is no photo or it fails, until the src changes", async () => {
    const { rerender } = render(ProductStage, {
        props: { src: "/broken.jpg", alt: "A" },
    });

    await fireEvent.error(backdrop()!);
    expect(backdrop()).toBeNull();

    await rerender({ src: "/b.jpg", alt: "A" });
    expect(backdrop()).toHaveAttribute("src", "/b.jpg");

    await rerender({ src: null, alt: "A" });
    expect(backdrop()).toBeNull();
});
