"use client";

import { UploadIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useId, useState, type DragEvent, type ReactNode } from "react";

import { cn } from "@/shared/utils/cn";

type FileDropzoneProps = {
  title: ReactNode;
  /** Formats and limits: "Excel .xlsx, tối đa 5 MB". */
  description?: ReactNode;
  /** Same syntax as `<input accept>`, e.g. ".xlsx,.csv" or "image/*". */
  accept: string;
  maxSizeMb: number;
  multiple?: boolean;
  disabled?: boolean;
  onFiles: (files: File[]) => void;
  className?: string;
};

function isAccepted(file: File, accept: string) {
  const name = file.name.toLowerCase();
  return accept.split(",").some((part) => {
    const rule = part.trim().toLowerCase();
    if (rule.startsWith(".")) return name.endsWith(rule);
    return rule.endsWith("/*") ? file.type.startsWith(rule.slice(0, -1)) : file.type === rule;
  });
}

/**
 * Drop area that is also a normal file input. Rejects files by type and size
 * and shows why; the server must check the content again.
 */
export function FileDropzone({
  title,
  description,
  accept,
  maxSizeMb,
  multiple = false,
  disabled = false,
  onFiles,
  className,
}: FileDropzoneProps) {
  const t = useTranslations("ui");
  const id = useId();
  const [isOver, setIsOver] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function take(list: FileList | null) {
    const files = Array.from(list ?? []).slice(0, multiple ? undefined : 1);
    if (!files.length) return;
    const wrongType = files.find((file) => !isAccepted(file, accept));
    const tooLarge = files.find((file) => file.size > maxSizeMb * 1024 * 1024);
    if (wrongType) return setError(t("fileWrongType", { name: wrongType.name }));
    if (tooLarge) return setError(t("fileTooLarge", { name: tooLarge.name, max: maxSizeMb }));
    setError(null);
    onFiles(files);
  }

  function onDrop(event: DragEvent) {
    event.preventDefault();
    setIsOver(false);
    if (!disabled) take(event.dataTransfer.files);
  }

  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <label
        htmlFor={id}
        onDragOver={(event) => {
          event.preventDefault();
          if (!disabled) setIsOver(true);
        }}
        onDragLeave={() => setIsOver(false)}
        onDrop={onDrop}
        className={cn(
          "flex cursor-pointer flex-col items-center gap-1.5 rounded-md border-2 border-dashed border-input bg-background p-8 text-center text-foreground-soft focus-within:border-primary hover:border-primary has-disabled:cursor-not-allowed has-disabled:opacity-50",
          isOver && "border-primary bg-accent",
        )}
      >
        <UploadIcon aria-hidden="true" className="size-6 text-accent-foreground" />
        <span className="font-medium text-foreground">{title}</span>
        {description ? <span className="text-[13px] text-muted-foreground">{description}</span> : null}
        <input
          id={id}
          type="file"
          className="sr-only"
          accept={accept}
          multiple={multiple}
          disabled={disabled}
          aria-describedby={error ? `${id}-error` : undefined}
          onChange={(event) => {
            take(event.target.files);
            // Allows picking the same file again after fixing it.
            event.target.value = "";
          }}
        />
      </label>
      {error ? (
        <p id={`${id}-error`} role="alert" className="text-[13px] font-medium text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
}
