import {
    buttonBase,
    buttonClass,
    buttonSizes,
    buttonVariants,
    type ButtonSize,
    type ButtonVariant,
} from "../../../resources/js/components/base/buttonClasses";

test("defaults to a primary, medium button", () => {
    expect(buttonClass()).toBe(
        `${buttonBase} ${buttonVariants.primary} ${buttonSizes.md}`,
    );
});

const variants = Object.keys(buttonVariants) as ButtonVariant[];
const sizes = Object.keys(buttonSizes) as ButtonSize[];

test.each(variants.flatMap((v) => sizes.map((s) => [v, s] as const)))(
    "combines the %s variant with the %s size",
    (variant, size) => {
        expect(buttonClass(variant, size)).toBe(
            [buttonBase, buttonVariants[variant], buttonSizes[size]].join(" "),
        );
    },
);
