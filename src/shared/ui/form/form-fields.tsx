"use client";

import { useId, type ComponentProps, type ReactNode } from "react";
import { useController, type Control, type FieldPath, type FieldValues } from "react-hook-form";

import { Checkbox } from "@/shared/ui/checkbox";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/shared/ui/field";
import { Input } from "@/shared/ui/input";
import { NativeSelectOption } from "@/shared/ui/native-select";
import { SearchableSelect } from "@/shared/ui/searchable-select";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/ui/select";
import { Textarea } from "@/shared/ui/textarea";

type BaseFieldProps<T extends FieldValues> = {
  control: Control<T>;
  name: FieldPath<T>;
  label: string;
  description?: ReactNode;
  required?: boolean;
  disabled?: boolean;
  className?: string;
};

function FieldShell({
  id,
  label,
  description,
  required,
  error,
  className,
  children,
}: {
  id: string;
  label: string;
  description?: ReactNode;
  required?: boolean;
  error?: { message?: string };
  className?: string;
  children: ReactNode;
}) {
  return (
    <Field data-invalid={Boolean(error)} className={className}>
      <FieldLabel htmlFor={id}>
        {label}
        {required ? (
          <span aria-hidden="true" className="text-destructive">
            *
          </span>
        ) : null}
      </FieldLabel>
      {children}
      {description ? <FieldDescription id={`${id}-description`}>{description}</FieldDescription> : null}
      <FieldError id={`${id}-error`} errors={[error]} />
    </Field>
  );
}

function describedBy(id: string, hasDescription: boolean, hasError: boolean) {
  return [hasDescription && `${id}-description`, hasError && `${id}-error`].filter(Boolean).join(" ") || undefined;
}

export function TextField<T extends FieldValues>({
  control,
  name,
  label,
  description,
  required,
  disabled,
  className,
  ...inputProps
}: BaseFieldProps<T> & Omit<ComponentProps<typeof Input>, "name" | "value" | "onChange" | "onBlur">) {
  const id = useId();
  const { field, fieldState } = useController({ control, name, disabled });
  return (
    <FieldShell {...{ id, label, description, required, className }} error={fieldState.error}>
      <Input
        id={id}
        {...inputProps}
        {...field}
        value={(field.value as string | undefined) ?? ""}
        aria-invalid={fieldState.invalid}
        aria-required={required}
        aria-describedby={describedBy(id, Boolean(description), fieldState.invalid)}
      />
    </FieldShell>
  );
}

export function NumberField<T extends FieldValues>({
  control,
  name,
  label,
  description,
  required,
  disabled,
  className,
  ...inputProps
}: BaseFieldProps<T> & Omit<ComponentProps<typeof Input>, "name" | "value" | "onChange" | "onBlur" | "type">) {
  const id = useId();
  const { field, fieldState } = useController({ control, name, disabled });
  return (
    <FieldShell {...{ id, label, description, required, className }} error={fieldState.error}>
      <Input
        id={id}
        type="number"
        inputMode="numeric"
        {...inputProps}
        {...field}
        value={Number.isFinite(field.value) ? field.value : ""}
        onChange={(event) => {
          const value = event.target.valueAsNumber;
          field.onChange(Number.isNaN(value) ? undefined : value);
        }}
        aria-invalid={fieldState.invalid}
        aria-required={required}
        aria-describedby={describedBy(id, Boolean(description), fieldState.invalid)}
      />
    </FieldShell>
  );
}

export function TextareaField<T extends FieldValues>({
  control,
  name,
  label,
  description,
  required,
  disabled,
  className,
  ...textareaProps
}: BaseFieldProps<T> & Omit<ComponentProps<typeof Textarea>, "name" | "value" | "onChange" | "onBlur">) {
  const id = useId();
  const { field, fieldState } = useController({ control, name, disabled });
  return (
    <FieldShell {...{ id, label, description, required, className }} error={fieldState.error}>
      <Textarea
        id={id}
        {...textareaProps}
        {...field}
        value={(field.value as string | undefined) ?? ""}
        aria-invalid={fieldState.invalid}
        aria-required={required}
        aria-describedby={describedBy(id, Boolean(description), fieldState.invalid)}
      />
    </FieldShell>
  );
}

export type SelectOption = { value: string; label: string };

export function SelectField<T extends FieldValues>({
  control,
  name,
  label,
  description,
  required,
  disabled,
  className,
  options,
  placeholder,
}: BaseFieldProps<T> & { options: SelectOption[]; placeholder?: string }) {
  const id = useId();
  const {
    field: { ref, name: fieldName, value, onChange, onBlur, disabled: isDisabled },
    fieldState,
  } = useController({ control, name, disabled });
  return (
    <FieldShell {...{ id, label, description, required, className }} error={fieldState.error}>
      <Select
        name={fieldName}
        value={(value as string | undefined) ?? ""}
        onValueChange={onChange}
        disabled={isDisabled}
      >
        <SelectTrigger
          id={id}
          ref={ref}
          onBlur={onBlur}
          className="w-full"
          aria-invalid={fieldState.invalid}
          aria-required={required}
          aria-describedby={describedBy(id, Boolean(description), fieldState.invalid)}
        >
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent>
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </FieldShell>
  );
}

/**
 * Choice from a long or optional list (employees, destinations): opens a
 * search box, and `placeholder` is an empty option that clears the value.
 */
export function SearchSelectField<T extends FieldValues>({
  control,
  name,
  label,
  description,
  required,
  disabled,
  className,
  options,
  placeholder,
  onValueChange,
}: BaseFieldProps<T> & {
  options: SelectOption[];
  placeholder: string;
  /** After the field has changed, for example to fill in other fields. */
  onValueChange?: (value: string) => void;
}) {
  const id = useId();
  const { field, fieldState } = useController({ control, name, disabled });
  return (
    <FieldShell {...{ id, label, description, required, className }} error={fieldState.error}>
      <SearchableSelect
        id={id}
        {...field}
        onChange={(event) => {
          field.onChange(event);
          onValueChange?.(event.target.value);
        }}
        value={(field.value as string | undefined) ?? ""}
        className="w-full"
        aria-invalid={fieldState.invalid}
        aria-required={required}
        aria-describedby={describedBy(id, Boolean(description), fieldState.invalid)}
      >
        <NativeSelectOption value="">{placeholder}</NativeSelectOption>
        {options.map((option) => (
          <NativeSelectOption key={option.value} value={option.value}>
            {option.label}
          </NativeSelectOption>
        ))}
      </SearchableSelect>
    </FieldShell>
  );
}

/** One yes/no choice with an optional explanation under it. */
export function CheckboxField<T extends FieldValues>({
  control,
  name,
  label,
  description,
  required,
  disabled,
  className,
}: BaseFieldProps<T>) {
  const id = useId();
  const {
    field: { ref, name: fieldName, value, onChange, onBlur, disabled: isDisabled },
    fieldState,
  } = useController({ control, name, disabled });
  return (
    <div className={className}>
      <div className="flex items-start gap-2.5">
        <Checkbox
          id={id}
          ref={ref}
          name={fieldName}
          checked={Boolean(value)}
          onCheckedChange={(checked) => onChange(checked === true)}
          onBlur={onBlur}
          disabled={isDisabled}
          aria-invalid={fieldState.invalid}
          aria-required={required}
          aria-describedby={describedBy(id, Boolean(description), fieldState.invalid)}
          className="mt-px"
        />
        <div className="min-w-0">
          <label htmlFor={id} className="cursor-pointer">
            {label}
          </label>
          {description ? <FieldDescription id={`${id}-description`}>{description}</FieldDescription> : null}
        </div>
      </div>
      <FieldError id={`${id}-error`} errors={[fieldState.error]} className="mt-1" />
    </div>
  );
}
