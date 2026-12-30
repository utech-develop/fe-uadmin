"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { useMemo } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

import { useFormSubmit } from "@/shared/hooks/use-form-submit";
import { Button } from "@/shared/ui/button";
import { TextField } from "@/shared/ui/form/form-fields";
import { Panel, PanelBody, PanelFooter, PanelHeader } from "@/shared/ui/panel";
import { parseInviteCode } from "@/shared/utils/invite-code";

import { useAcceptInvitation } from "../api/profile-api";

/** A personal account joins a company's staff list with the code the company gave out. */
export function JoinCompanyPanel() {
  const t = useTranslations("auth.profile");
  const accept = useAcceptInvitation();
  const schema = useMemo(
    () => z.object({ code: z.string().refine((value) => parseInviteCode(value), t("joinCodeInvalid")) }),
    [t],
  );
  const form = useForm<{ code: string }>({ resolver: zodResolver(schema), defaultValues: { code: "" } });
  const onSubmit = useFormSubmit(form, async ({ code }) => {
    await accept.mutate(code);
    form.reset();
    toast.success(t("joined"));
  });
  return (
    <Panel>
      <PanelHeader title={t("join")} description={t("joinHint")} />
      <form onSubmit={onSubmit} noValidate>
        <PanelBody>
          <TextField
            control={form.control}
            name="code"
            label={t("joinCode")}
            autoComplete="off"
            maxLength={60}
            className="max-w-md"
            required
          />
        </PanelBody>
        <PanelFooter className="justify-end">
          <Button type="submit" disabled={accept.isPending}>
            {t("joinSubmit")}
          </Button>
        </PanelFooter>
      </form>
    </Panel>
  );
}
