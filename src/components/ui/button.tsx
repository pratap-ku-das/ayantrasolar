import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";
const variants=cva("btn",{variants:{variant:{primary:"btn-primary",secondary:"btn-secondary",outline:"btn-outline"}},defaultVariants:{variant:"primary"}});
export function Button({asChild,variant,className,...props}:ComponentProps<"button">&VariantProps<typeof variants>&{asChild?:boolean}) {
  const Element=asChild?Slot:"button";
  return <Element className={cn(variants({variant}),className)} {...props}/>;
}
