"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Clock3Icon, PencilIcon, PlusIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useMemo, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";

import type { CompanySetting } from "@/shared/api/contract";
import { SETTING_KINDS, type SettingKind } from "@/shared/api/enums";
import { usePermission } from "@/shared/auth/use-permission";
import { settingsOf, useEmployeesQuery, useSettingsQuery } from "@/shared/data/company";
import { useFormSubmit } from "@/shared/hooks/use-form-submit";
import { Link } from "@/shared/i18n/navigation";
import { Button } from "@/shared/ui/button";
import { QueryState } from "@/shared/ui/feedback/query-state";
import { EmptyState } from "@/shared/ui/feedback/states";
import { FieldGroup } from "@/shared/ui/field";
import { FormDialog } from "@/shared/ui/form/form-dialog";
import { TextField } from "@/shared/ui/form/form-fields";
import { ItemList, ItemRow } from "@/shared/ui/item-list";
import { PageHeader } from "@/shared/ui/page-header";
import { Panel, PanelHeader } from "@/shared/ui/panel";
import { slugify } from "@/shared/utils/format";

import { useSaveSetting } from "../api/queries";
import { createSettingSchema, type SettingInput } from "../types/organization";

type Editing = { kind: SettingKind; setting?: CompanySetting };

/** `slugify` in the upper-case style of setting codes: "Phòng Điều hành" → "PHONG-DIEU-HANH". */
const codeFrom = (name: string) => slugify(name).toUpperCase().slice(0, 30).replace(/-$/, "");

function SettingDialog({ editing, taken, onClose }: { editing: Editing; taken: string[]; onClose: () => void }) {
  const t = useTranslations("settings");
  const tv = useTranslations("validation");
  const { kind, setting } = editing;
  const save = useSaveSetting();
  const schema = useMemo(() => createSettingSchema(tv), [tv]);
  const form = useForm<SettingInput>({
    resolver: zodResolver(schema),
    defaultValues: { kind, name: setting?.name ?? "", code: setting?.code ?? "" },
  });
  const suggestion = codeFrom(useWatch({ control: form.control, name: "name" }));
  const onSubmit = useFormSubmit(form, async (input) => {
    const values = { ...input, code: input.code || codeFrom(input.name) };
    // The same code would rename the existing entry instead of adding one.
    if (!setting && taken.includes(values.code.toUpperCase())) {
      form.setError("code", { message: t("codeTaken") }, { shouldFocus: true });
      return;
    }
    await save.mutate(values);
    toast.success(t(setting ? "renamed" : "added", { name: values.name }));
    onClose();
  });
  return (
    <FormDialog
      open
      onOpenChange={(open) => !open && onClose()}
      title={t(setting ? `edit_${kind}` : `add_${kind}`)}
      description={setting ? t("editHint") : undefined}
      submitLabel={t(setting ? "save" : "add")}
      isPending={save.isPending}
      onSubmit={onSubmit}
      size="sm"
    >
      <FieldGroup>
        <TextField control={form.control} name="name" label={t("name")} maxLength={120} required />
        <TextField
          control={form.control}
          name="code"
          label={t("code")}
          description={setting ? undefined : t("codeHint")}
          placeholder={suggestion}
          maxLength={30}
          readOnly={Boolean(setting)}
        />
      </FieldGroup>
    </FormDialog>
  );
}

/** Lists the company picks from when it adds staff and assigns people (ORG-3.1-03). */
export function SettingsPage() {
  const t = useTranslations("settings");
  const tPages = useTranslations("pages");
  const canManage = usePermission("organization:manage");
  const query = useSettingsQuery();
  const employees = useEmployeesQuery();
  const [editing, setEditing] = useState<Editing | null>(null);
  const usedBy = (setting: CompanySetting) =>
    (employees.data ?? []).filter((item) => [item.departmentId, item.positionId].includes(setting.id)).length;
  return (
    <>
      <PageHeader
        title={tPages("organizationSettings.title")}
        description={tPages("organizationSettings.description")}
        actions={
          <Button asChild variant="outline">
            <Link href="/hr/attendance?view=policy">
              <Clock3Icon aria-hidden="true" />
              {t("policy")}
            </Link>
          </Button>
        }
      />
      <QueryState query={query} rows={6}>
        {(settings) => (
          <div className="grid items-start gap-4 sm:grid-cols-2 columns:grid-cols-3">
            {SETTING_KINDS.map((kind) => {
              const rows = settingsOf(settings, kind).sort((a, b) => a.name.localeCompare(b.name, "vi"));
              return (
                <Panel key={kind}>
                  <PanelHeader
                    title={t(kind)}
                    count={rows.length}
                    description={t(`hint_${kind}`)}
                    actions={
                      canManage ? (
                        <Button
                          size="sm"
                          variant="outline"
                          aria-label={t(`add_${kind}`)}
                          onClick={() => setEditing({ kind })}
                        >
                          <PlusIcon aria-hidden="true" />
                          {t("add")}
                        </Button>
                      ) : undefined
                    }
                  />
                  {rows.length ? (
                    <ItemList>
                      {rows.map((setting) => (
                        <ItemRow
                          key={setting.id}
                          title={setting.name}
                          detail={[setting.code, kind !== "EVENT_ROLE" && t("usedBy", { count: usedBy(setting) })]
                            .filter(Boolean)
                            .join(" · ")}
                          trailing={
                            canManage ? (
                              <Button
                                variant="ghost"
                                size="icon-sm"
                                aria-label={t("rename", { name: setting.name })}
                                onClick={() => setEditing({ kind, setting })}
                              >
                                <PencilIcon aria-hidden="true" />
                              </Button>
                            ) : undefined
                          }
                        />
                      ))}
                    </ItemList>
                  ) : (
                    <EmptyState title={t("empty")} description={t(`hint_${kind}`)} />
                  )}
                </Panel>
              );
            })}
          </div>
        )}
      </QueryState>
      {editing ? (
        <SettingDialog
          editing={editing}
          taken={settingsOf(query.data, editing.kind).map((item) => item.code.toUpperCase())}
          onClose={() => setEditing(null)}
        />
      ) : null}
    </>
  );
}
