import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap text-sm font-medium ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 transition-all duration-500 ease-out relative overflow-hidden group/btn",
  {
    variants: {
      variant: {
        default: [
          "bg-gradient-to-r from-primary via-primary to-primary text-primary-foreground",
          "shadow-[0_4px_14px_0_hsl(var(--primary)/0.25)]",
          "hover:shadow-[0_6px_20px_0_hsl(var(--primary)/0.35)]",
          "hover:from-primary hover:via-accent hover:to-primary",
          "hover:-translate-y-0.5",
          "active:translate-y-0 active:shadow-[0_2px_10px_0_hsl(var(--primary)/0.2)]",
          "before:absolute before:inset-0 before:bg-gradient-to-r before:from-transparent before:via-primary-foreground/20 before:to-transparent",
          "before:translate-x-[-200%] hover:before:translate-x-[200%] before:transition-transform before:duration-700",
        ].join(" "),
        destructive: [
          "bg-gradient-to-r from-destructive to-destructive text-destructive-foreground",
          "shadow-[0_4px_14px_0_hsl(var(--destructive)/0.25)]",
          "hover:shadow-[0_6px_20px_0_hsl(var(--destructive)/0.35)]",
          "hover:from-destructive/90 hover:to-destructive",
          "hover:-translate-y-0.5",
          "active:translate-y-0",
        ].join(" "),
        outline: [
          "border-2 border-border bg-transparent text-foreground",
          "shadow-[0_2px_8px_0_hsl(var(--foreground)/0.04)]",
          "hover:border-primary hover:text-primary",
          "hover:shadow-[0_4px_16px_0_hsl(var(--primary)/0.1)]",
          "hover:bg-primary/5",
          "hover:-translate-y-0.5",
          "active:translate-y-0",
          "before:absolute before:inset-0 before:bg-gradient-to-r before:from-transparent before:via-primary/10 before:to-transparent",
          "before:translate-x-[-200%] hover:before:translate-x-[200%] before:transition-transform before:duration-700",
        ].join(" "),
        secondary: [
          "bg-secondary text-secondary-foreground",
          "shadow-[0_2px_8px_0_hsl(var(--secondary)/0.3)]",
          "hover:shadow-[0_4px_14px_0_hsl(var(--secondary)/0.4)]",
          "hover:bg-secondary/90",
          "hover:-translate-y-0.5",
          "active:translate-y-0",
        ].join(" "),
        ghost: [
          "text-foreground",
          "hover:bg-accent/50 hover:text-accent-foreground",
          "hover:-translate-y-0.5",
          "active:translate-y-0",
        ].join(" "),
        link: "text-primary underline-offset-4 hover:underline hover:text-primary/80 transition-colors",
        premium: [
          "bg-gradient-to-r from-primary via-accent to-primary text-primary-foreground",
          "shadow-[0_4px_20px_0_hsl(var(--primary)/0.3)]",
          "hover:shadow-[0_8px_30px_0_hsl(var(--accent)/0.4)]",
          "hover:from-accent hover:via-primary hover:to-accent",
          "hover:-translate-y-1",
          "active:translate-y-0",
          "before:absolute before:inset-0 before:bg-gradient-to-r before:from-transparent before:via-primary-foreground/30 before:to-transparent",
          "before:translate-x-[-200%] hover:before:translate-x-[200%] before:transition-transform before:duration-1000",
          "after:absolute after:inset-0 after:rounded-[inherit] after:bg-gradient-to-t after:from-transparent after:to-primary-foreground/10",
        ].join(" "),
      },
      size: {
        default: "h-11 px-6 py-2 rounded-xl",
        sm: "h-9 rounded-lg px-4 text-xs",
        lg: "h-14 rounded-xl px-10 text-base",
        icon: "h-11 w-11 rounded-xl",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp 
        className={cn(buttonVariants({ variant, size, className }))} 
        ref={ref} 
        {...props} 
      />
    );
  },
);
Button.displayName = "Button";

export { Button, buttonVariants };
