import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "radix-ui";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
    "flex justify-center border border border-gray-300 items-center group active:translate-y-px transition-all duration-150 bg-linear-to-b cursor-pointer select-none disabled:pointer-events-none disabled:opacity-50 data-[state=open]:bg-secondary",
    {
        variants: {
            variant: {
                default:
                    "shadow-[6px_6px_12px_#d1d5db,-6px_-6px_12px_#ffffff] active:shadow-[inset_4px_4px_8px_#d1d5db,inset_-4px_-4px_8px_#ffffff] dark:from-[#2a2a2a] dark:to-[#1a1a1a] dark:shadow-[0_8px_16px_-4px_rgba(0,0,0,0.8),inset_0_1px_1px_rgba(255,255,255,0.1)] dark:active:shadow-[inset_2px_2px_4px_#000] ",
                outline:
                    "border-border bg-background shadow-xs hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground dark:border-input dark:bg-input/30 dark:hover:bg-input/50",
                secondary:
                    "bg-secondary text-secondary-foreground hover:bg-secondary/80 aria-expanded:bg-secondary aria-expanded:text-secondary-foreground",
                ghost: "hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground dark:hover:bg-muted/50",
                destructive:
                    "bg-destructive/10 text-destructive hover:bg-destructive/20 focus-visible:border-destructive/40 focus-visible:ring-destructive/20 dark:bg-destructive/20 dark:hover:bg-destructive/30 dark:focus-visible:ring-destructive/40",
                link: "text-primary underline-offset-4 hover:underline",
            },
            size: {
                default: "w-9 h-9 gap-1.5 rounded-md in-data-[slot=button-group]:rounded-md",
                xs: "h-6 gap-1 rounded-[min(var(--radius-md),8px)] px-2 text-xs in-data-[slot=button-group]:rounded-md has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3",
                sm: "h-8 gap-1 rounded-[min(var(--radius-md),10px)] px-2.5 in-data-[slot=button-group]:rounded-md has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5",
                lg: "h-10 gap-1.5 px-2.5 has-data-[icon=inline-end]:pr-3 has-data-[icon=inline-start]:pl-3",
                icon: "size-9",
                "icon-xs":
                    "size-6 rounded-[min(var(--radius-md),8px)] in-data-[slot=button-group]:rounded-md [&_svg:not([class*='size-'])]:size-3",
                "icon-sm": "size-8 rounded-[min(var(--radius-md),10px)] in-data-[slot=button-group]:rounded-md",
                "icon-lg": "size-10",
            },
        },
        defaultVariants: {
            variant: "default",
            size: "sm",
        },
    },
);

function Button({
    className,
    variant = "default",
    size = "default",
    asChild = false,
    ...props
}: React.ComponentProps<"button"> &
    VariantProps<typeof buttonVariants> & {
        asChild?: boolean;
    }) {
    const Comp = asChild ? Slot.Root : "button";

    return (
        <Comp
            data-slot="button"
            data-variant={variant}
            data-size={size}
            className={cn(
                buttonVariants({ variant, size, className }), //Dark
                // "flex w-full justify-center items-center gap-x-0.5",
                "dark:text-zinc-400 font-normal tracking-wider uppercase text-xs",
                "dark:filter drop-shadow-[0_-1px_0px_rgba(0,0,0,0.8)]",
                "dark:group-active:text-zinc-500 transition-colors",
                //Light
                "text-zinc-600 font-normal tracking-tight text-xs",
                "filter drop-shadow-[0_1px_0px_#ffffff]",
            )}
            {...props}
        >
            {/* <div
                className={cn(
                    //Dark
                    "flex w-full justify-center items-center gap-x-0.5",
                    "dark:text-zinc-400 font-normal tracking-wider uppercase text-xs",
                    "dark:filter drop-shadow-[0_-1px_0px_rgba(0,0,0,0.8)]",
                    "dark:group-active:text-zinc-500 transition-colors",
                    //Light
                    "text-zinc-600 font-normal tracking-tight text-xs",
                    "filter drop-shadow-[0_1px_0px_#ffffff]",
                )}
            > */}
            {props.children}
            {/* </div> */}
        </Comp>
    );
}

export { Button, buttonVariants };
