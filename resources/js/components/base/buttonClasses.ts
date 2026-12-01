/** Shared by BaseButton and FormKit submit inputs so every button reads the same. */
export const buttonBase =
    "inline-flex items-center justify-center gap-2 rounded-tag font-semibold whitespace-nowrap no-underline transition-[background-color,color,transform] duration-150 ease-out active:translate-y-px disabled:cursor-not-allowed disabled:opacity-45";

export const buttonVariants = {
    primary: "bg-signal text-white hover:bg-signal-deep",
    secondary: "bg-ink text-white hover:bg-rail-edge",
    outline: "border border-ink bg-tag text-ink hover:bg-shelf",
} as const;

export const buttonSizes = {
    sm: "min-h-9 px-3 text-sm",
    md: "min-h-11 px-4 text-[0.95rem]",
    lg: "min-h-13 px-6 text-base",
} as const;

export type ButtonVariant = keyof typeof buttonVariants;
export type ButtonSize = keyof typeof buttonSizes;

export const buttonClass = (
    variant: ButtonVariant = "primary",
    size: ButtonSize = "md",
): string => [buttonBase, buttonVariants[variant], buttonSizes[size]].join(" ");
