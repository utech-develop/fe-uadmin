"use client";
import { useTranslations } from "next-intl";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { siteConfig } from "@/shared/config/site";
import { useFormSubmit } from "@/shared/hooks/use-form-submit";
import { Button } from "@/shared/ui/button";
import { QueryState } from "@/shared/ui/feedback/query-state";
import { EmptyState } from "@/shared/ui/feedback/states";
import { TextField } from "@/shared/ui/form/form-fields";
import { PageColumns } from "@/shared/ui/page-columns";
import { PageHeader } from "@/shared/ui/page-header";
import { Panel, PanelBody, PanelHeader } from "@/shared/ui/panel";
import { StatGroup } from "@/shared/ui/stat-group";
import { formatDate } from "@/shared/utils/format";
import { useSaleOverview } from "../api/sale";
export function SalePage({ name }: { name: string }) {
  const t = useTranslations("sale"),
    s = useTranslations("auth.signup");
  const { query, join, approve } = useSaleOverview();
  const form = useForm({ defaultValues: { invite: "" } });
  const submit = useFormSubmit(form, async ({ invite }) => {
    const code = invite.trim().toUpperCase();
    if (code !== "XANH24") {
      form.setError("invite", { message: s("badInvite") });
      return;
    }
    await join.mutate(code);
  });
  async function copy(slug: string, ref: string) {
    try {
      await navigator.clipboard.writeText(
        siteConfig.portalUrl + "/tour/" + encodeURIComponent(slug) + "?ref=" + encodeURIComponent(ref),
      );
      toast.success(t("copied"));
    } catch {
      toast.error(t("failed"));
    }
  }
  return (
    <>
      <PageHeader title={t("title", { name })} description={t("subtitle")} />
      <QueryState query={query}>
        {(data) => (
          <>
            <StatGroup
              stats={[
                {
                  label: t("companies"),
                  value: Number(data.status === "active"),
                  hint: t("pendingCount", { count: Number(data.status === "pending") }),
                },
                { label: t("tours"), value: data.tours.length },
                { label: t("guests"), value: 0 },
              ]}
            />
            <PageColumns
              aside={
                <>
                  <Panel>
                    <PanelHeader title={t("companies")} />
                    <PanelBody>
                      {data.status ? (
                        <>
                          <strong>{data.company}</strong>
                          <p>{t(data.status)}</p>
                          {data.status === "pending" && (
                            <Button disabled={approve.isPending} onClick={() => void approve.run(undefined)}>
                              {t("approve")}
                            </Button>
                          )}
                        </>
                      ) : (
                        t("none")
                      )}
                    </PanelBody>
                  </Panel>
                  {!data.status && (
                    <Panel>
                      <PanelHeader title={t("join")} />
                      <PanelBody>
                        <form className="grid gap-3" noValidate onSubmit={submit}>
                          <TextField
                            required
                            name="invite"
                            control={form.control}
                            label={t("invite")}
                            description={s("inviteHint")}
                          />
                          <Button type="submit" disabled={join.isPending}>
                            {t("send")}
                          </Button>
                        </form>
                      </PanelBody>
                    </Panel>
                  )}
                </>
              }
            >
              <Panel>
                <PanelHeader title={t("tours")} />
                {data.tours.length ? (
                  <ul className="divide-y">
                    {data.tours.map((tour) => (
                      <li key={tour.slug} className="flex flex-wrap items-center justify-between gap-3 p-4">
                        <div>
                          <p className="font-semibold">{tour.title}</p>
                          <p className="text-sm text-muted-foreground">
                            {data.company} · {formatDate(tour.date)} · {t("seats", { count: tour.available })}
                          </p>
                        </div>
                        <Button variant="outline" onClick={() => void copy(tour.slug, data.referral)}>
                          {t("copy")}
                        </Button>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <EmptyState title={t("empty")} description={t("emptyHint")} />
                )}
              </Panel>
            </PageColumns>
          </>
        )}
      </QueryState>
    </>
  );
}
