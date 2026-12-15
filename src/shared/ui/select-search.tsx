"use client";

import * as React from "react";
import { Popover } from "radix-ui";
import { useTranslations } from "next-intl";

function normalize(text: string) {
  return text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replaceAll("đ", "d").trim();
}

export function SelectSearch({ children }: { children: React.ReactElement }) {
  const t = useTranslations("common");
  const field = React.useRef<HTMLSelectElement | null>(null);
  const restoreFocus = React.useRef(true);
  const listId = React.useId();
  const [options, setOptions] = React.useState<HTMLOptionElement[] | null>(null);
  const [query, setQuery] = React.useState("");
  const [active, setActive] = React.useState(0);
  const matches = (options ?? []).filter((option) => normalize(option.label).includes(normalize(query)));
  const activeId = matches[active] ? listId + "-" + active : undefined;

  React.useEffect(() => {
    if (activeId) document.getElementById(activeId)?.scrollIntoView({ block: "nearest" });
  }, [activeId]);

  function open(select: HTMLSelectElement, text = "") {
    field.current = select;
    restoreFocus.current = true;
    const choices = Array.from(select.options).filter((option) => !option.matches(":disabled, [hidden], [hidden] *"));
    setOptions(choices);
    setQuery(text);
    setActive(
      text
        ? 0
        : Math.max(
            0,
            choices.findIndex((option) => option.selected),
          ),
    );
  }

  function choose(option: HTMLOptionElement) {
    const select = field.current;
    if (select && select.selectedIndex !== option.index) {
      select.selectedIndex = option.index;
      select.dispatchEvent(new Event("input", { bubbles: true }));
      select.dispatchEvent(new Event("change", { bubbles: true }));
    }
    setOptions(null);
  }

  function eligible(target: EventTarget) {
    return target instanceof HTMLSelectElement && !target.multiple && !target.matches(":disabled");
  }

  return (
    <Popover.Root
      open={options !== null}
      onOpenChange={(value) => {
        if (!value) setOptions(null);
      }}
    >
      <Popover.Anchor
        asChild
        data-search-open={options !== null || undefined}
        onPointerDown={(event) => {
          if (event.button === 0 && eligible(event.target)) event.preventDefault();
        }}
        onMouseDown={(event) => {
          if (event.button === 0 && eligible(event.target)) event.preventDefault();
        }}
        onClick={(event) => {
          if (event.target instanceof HTMLSelectElement && eligible(event.target)) {
            event.preventDefault();
            open(event.target);
          }
        }}
        onKeyDown={(event) => {
          if (!(event.target instanceof HTMLSelectElement) || !eligible(event.target) || event.ctrlKey || event.metaKey)
            return;
          if (["Enter", " ", "ArrowDown", "ArrowUp"].includes(event.key)) {
            event.preventDefault();
            open(event.target);
          } else if (event.key.length === 1 && !event.altKey) {
            event.preventDefault();
            open(event.target, event.key);
          }
        }}
      >
        {children}
      </Popover.Anchor>
      <Popover.Portal>
        <Popover.Content
          aria-label={t("search")}
          align="start"
          sideOffset={4}
          collisionPadding={8}
          className="z-50 w-(--radix-popover-trigger-width) select-panel overflow-hidden overscroll-y-contain"
          onInteractOutside={() => {
            restoreFocus.current = false;
          }}
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            if (restoreFocus.current) field.current?.focus();
          }}
        >
          <input
            role="combobox"
            aria-label={t("search")}
            aria-expanded
            aria-controls={listId}
            aria-autocomplete="list"
            aria-activedescendant={activeId}
            placeholder={t("search")}
            autoComplete="off"
            value={query}
            className="w-full rounded-md border bg-background px-2.5 py-1.5 text-base shell:text-sm"
            onChange={(event) => {
              setQuery(event.target.value);
              setActive(0);
            }}
            onKeyDown={(event) => {
              if (event.nativeEvent.isComposing) return;
              if (event.key === "Enter") {
                event.preventDefault();
                if (matches[active]) choose(matches[active]);
              } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
                event.preventDefault();
                setActive(Math.max(0, Math.min(matches.length - 1, active + (event.key === "ArrowDown" ? 1 : -1))));
              } else if (event.key === "Tab") {
                field.current?.focus();
                restoreFocus.current = false;
                setOptions(null);
              }
            }}
          />
          <ul
            role="listbox"
            id={listId}
            aria-label={t("search")}
            className="mt-1 max-h-56 space-y-0.5 overflow-y-auto overscroll-y-contain"
          >
            {matches.map((option, index) => (
              <li
                key={option.index}
                id={listId + "-" + index}
                role="option"
                aria-selected={option.selected}
                data-active={index === active}
                className="select-row hover:select-row-active data-[active=true]:select-row-active"
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => choose(option)}
              >
                {option.label}
              </li>
            ))}
          </ul>
          {matches.length === 0 && (
            <p role="status" className="px-3 py-2 text-sm text-muted-foreground">
              {t("noMatchingOptions")}
            </p>
          )}
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
