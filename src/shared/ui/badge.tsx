import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/shared/utils/cn";
import { Slot } from "radix-ui";

const badgeVariants = cva(
  "inline-flex w-fit shrink-0 items-center gap-1.5 rounded-sm border border-transparent px-2 py-0.5 text-xs font-medium whitespace-nowrap [&>svg]:pointer-events-none [&>svg]:size-3",
  {
    variants: {
      variant: {
        /** Good or upcoming: "Đang hoạt động", "Còn 7 ngày". */
        default: "bg-accent text-accent-foreground",
        /** Happening right now, with a blinking dot: "Đang diễn ra". */
        live: "bg-primary text-primary-foreground before:size-1.5 before:animate-pulse before:rounded-full before:bg-current",
        /** Finished or inactive: "Đã kết thúc", "Tạm nghỉ". */
        neutral: "bg-muted text-foreground-soft",
        draft: "border-dashed border-input text-foreground-soft",
        /** Needs attention: "Chờ duyệt". */
        warning: "bg-warning-soft text-warning",
        /** Blocked or missing: "Đã khoá", "Chưa phân công". */
        destructive: "bg-destructive-soft text-destructive",
        info: "bg-info-soft text-info",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

function Badge({
  className,
  variant = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"span"> & VariantProps<typeof badgeVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : "span";

  return (
    <Comp data-slot="badge" data-variant={variant} className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

type BadgeVariant = NonNullable<VariantProps<typeof badgeVariants>["variant"]>;

export { Badge, badgeVariants, type BadgeVariant };
