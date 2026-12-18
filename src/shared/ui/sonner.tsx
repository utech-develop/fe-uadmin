"use client";

import { useTranslations } from "next-intl";
import { Toaster as Sonner, type ToasterProps } from "sonner";
import { CircleCheckIcon, InfoIcon, TriangleAlertIcon, CircleAlertIcon, Loader2Icon } from "lucide-react";

const Toaster = ({ ...props }: ToasterProps) => {
  const t = useTranslations("common");
  return (
    <Sonner
      theme="light"
      position="top-right"
      expand
      closeButton
      duration={4000}
      className="toaster group"
      icons={{
        success: <CircleCheckIcon className="size-5 fill-current stroke-card" />,
        info: <InfoIcon className="size-5 fill-current stroke-card" />,
        warning: <TriangleAlertIcon className="size-5 fill-current stroke-card" />,
        error: <CircleAlertIcon className="size-5 fill-current stroke-card" />,
        loading: <Loader2Icon className="size-4 animate-spin" />,
      }}
      style={
        {
          "--normal-bg": "var(--card)",
          "--normal-text": "var(--foreground-soft)",
          "--normal-border": "var(--border)",
          "--toast-duration": "4000ms",
          "--border-radius": "var(--radius-lg)",
        } as React.CSSProperties
      }
      toastOptions={{
        closeButtonAriaLabel: t("close"),
        classNames: {
          toast: "cn-toast",
        },
      }}
      {...props}
    />
  );
};

export { Toaster };
