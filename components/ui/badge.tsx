import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva("inline-flex w-fit items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold [&>svg]:size-3.5", {
  variants: {
    variant: {
      available: "bg-lime text-forest",
      preorder: "bg-tangerine text-forest",
      info: "bg-ice text-forest",
      neutral: "bg-muted text-muted-foreground",
    },
  },
  defaultVariants: { variant: "neutral" },
});

export function Badge({ className, variant, ...props }: React.ComponentProps<"span"> & VariantProps<typeof badgeVariants>) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}
