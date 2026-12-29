"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2Icon, PlusIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useMemo, useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";

import type { Destination, GuideArticle, TravelCategory } from "@/shared/api/contract";
import { GUIDE_STATUSES } from "@/shared/api/enums";
import { useDestinationsQuery } from "@/shared/data/tours";
import { useEnumLabel } from "@/shared/hooks/use-enum-label";
import { useFormSubmit } from "@/shared/hooks/use-form-submit";
import { useUnsavedChanges } from "@/shared/hooks/use-unsaved-changes";
import { Link, useRouter } from "@/shared/i18n/navigation";
import { ActionBar } from "@/shared/ui/action-bar";
import { Button } from "@/shared/ui/button";
import { Callout } from "@/shared/ui/callout";
import { Chip, ChipGroup } from "@/shared/ui/chip";
import { CoverImage } from "@/shared/ui/cover-image";
import { QueryState } from "@/shared/ui/feedback/query-state";
import { EmptyState } from "@/shared/ui/feedback/states";
import { FieldGroup } from "@/shared/ui/field";
import { NumberField, SearchSelectField, SelectField, TextareaField, TextField } from "@/shared/ui/form/form-fields";
import { ItemList, ItemRow } from "@/shared/ui/item-list";
import { OptionCards } from "@/shared/ui/option-card";
import { PageColumns } from "@/shared/ui/page-columns";
import { PageHeader } from "@/shared/ui/page-header";
import { Panel, PanelBody, PanelHeader } from "@/shared/ui/panel";
import { SearchInput } from "@/shared/ui/search-input";
import { Toolbar } from "@/shared/ui/toolbar";
import { formatDate, matchesText, slugify } from "@/shared/utils/format";

import { useGuideCategoriesQuery, useGuideQuery, useGuidesQuery, useSaveGuide } from "../api/queries";
import { createGuideSchema, GUIDE_DEFAULTS, type GuideInput } from "../types/tours";

export function GuideListPage() {
  const t = useTranslations("guides");
  const tPages = useTranslations("pages");
  const tCommon = useTranslations("common");
  const [category, setCategory] = useState("");
  const [keyword, setKeyword] = useState("");
  const query = useGuidesQuery();
  const categories = useGuideCategoriesQuery();
  const found = (query.data ?? [])
    .filter((item) => !category || item.categorySlug === category)
    .filter((item) => matchesText(keyword, item.title, item.summary, item.destinationName))
    .sort((a, b) => (b.publishedAt ?? "").localeCompare(a.publishedAt ?? ""));
  const create = (
    <Button asChild>
      <Link href="/admin/guides/new">
        <PlusIcon aria-hidden="true" />
        {t("create")}
      </Link>
    </Button>
  );
  return (
    <>
      <PageHeader title={tPages("guides.title")} description={tPages("guides.description")} actions={create} />
      <Toolbar>
        <ChipGroup label={t("category")}>
          <Chip selected={!category} onClick={() => setCategory("")}>
            {tCommon("all")}
          </Chip>
          {categories.data?.map((item) => (
            <Chip key={item.id} selected={category === item.slug} onClick={() => setCategory(item.slug)}>
              {item.name}
            </Chip>
          ))}
        </ChipGroup>
        <SearchInput
          label={t("searchLabel")}
          placeholder={t("searchLabel")}
          value={keyword}
          onChange={(event) => setKeyword(event.target.value)}
          className="sm:ml-auto sm:max-w-80"
        />
      </Toolbar>
      <Callout tone="info">{t("draftNote")}</Callout>
      <Panel>
        <PanelHeader title={t("published")} count={found.length} />
        <QueryState query={query} rows={4}>
          {(all) =>
            found.length ? (
              <ItemList>
                {found.map((item) => (
                  <ItemRow
                    key={item.id}
                    media={<CoverImage src={item.coverUrl} alt="" className="h-14 w-20" />}
                    title={item.title}
                    detail={[
                      item.categoryName,
                      item.destinationName,
                      item.readingMinutes !== null && t("readingTime", { count: item.readingMinutes }),
                      formatDate(item.publishedAt),
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                    href={`/admin/guides/${item.slug}`}
                  />
                ))}
              </ItemList>
            ) : (
              <EmptyState
                title={all.length ? tCommon("noMatch") : t("empty")}
                description={all.length ? tCommon("noMatchHint") : t("emptyHint")}
                action={all.length ? undefined : create}
              />
            )
          }
        </QueryState>
      </Panel>
    </>
  );
}

function GuideForm({
  article,
  categories,
  destinations,
}: {
  article?: GuideArticle;
  categories: TravelCategory[];
  destinations: Destination[];
}) {
  const t = useTranslations("guides");
  const tv = useTranslations("validation");
  const tCommon = useTranslations("common");
  const statusLabel = useEnumLabel("guideStatus");
  const router = useRouter();
  const save = useSaveGuide();
  const schema = useMemo(() => createGuideSchema(tv), [tv]);
  const form = useForm<GuideInput>({
    resolver: zodResolver(schema),
    defaultValues: article
      ? {
          title: article.title,
          slug: article.slug,
          categoryId: String(categories.find((item) => item.slug === article.categorySlug)?.id ?? ""),
          destinationId: String(destinations.find((item) => item.slug === article.destinationSlug)?.id ?? ""),
          summary: article.summary ?? "",
          content: article.content ?? "",
          coverUrl: article.coverUrl ?? "",
          readingMinutes: article.readingMinutes ?? undefined,
          // Only published articles can be read back, so an opened one is published.
          status: "PUBLISHED",
        }
      : GUIDE_DEFAULTS,
  });
  const { isDirty, isSubmitted, isSubmitting, isSubmitSuccessful } = form.formState;
  useUnsavedChanges(isDirty && !isSubmitting && !isSubmitSuccessful, t("leaveWarning"));
  const [coverUrl, content] = useWatch({ control: form.control, name: ["coverUrl", "content"] });
  const words = content.trim() ? content.trim().split(/\s+/).length : 0;
  const onSubmit = useFormSubmit(form, async (input) => {
    const values = { ...input, readingMinutes: input.readingMinutes ?? Math.max(1, Math.round(words / 200)) };
    const result = await save.mutate({ id: article?.id, values });
    toast.success(t(`saved_${values.status}`, { name: result.title }));
    router.push("/admin/guides");
  });

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
      {categories.length ? null : <Callout tone="warning">{t("noCategories")}</Callout>}
      <PageColumns
        aside={
          <>
            <Panel>
              <PanelHeader title={t("publishing")} />
              <PanelBody>
                <Controller
                  control={form.control}
                  name="status"
                  render={({ field }) => (
                    <OptionCards
                      label={t("status")}
                      className="grid-cols-1"
                      options={GUIDE_STATUSES.map((value) => ({
                        value,
                        title: statusLabel(value),
                        detail: t(`statusHint_${value}`),
                      }))}
                      value={field.value}
                      onValueChange={field.onChange}
                    />
                  )}
                />
              </PanelBody>
            </Panel>
            <Panel>
              <PanelHeader title={t("cover")} />
              <PanelBody>
                <CoverImage src={coverUrl} alt="" className="aspect-video w-full" />
                <TextField
                  control={form.control}
                  name="coverUrl"
                  label={t("coverUrl")}
                  placeholder="https://"
                  inputMode="url"
                  maxLength={500}
                />
              </PanelBody>
            </Panel>
          </>
        }
      >
        <Panel>
          <PanelHeader title={t("content")} />
          <PanelBody>
            <FieldGroup>
              <TextField
                control={form.control}
                name="title"
                label={t("title")}
                maxLength={250}
                required
                onInput={(event) => {
                  if (article || form.getFieldState("slug").isTouched) return;
                  form.setValue("slug", slugify(event.currentTarget.value), {
                    shouldDirty: true,
                    shouldValidate: isSubmitted,
                  });
                }}
              />
              <TextField
                control={form.control}
                name="slug"
                label={t("slug")}
                maxLength={160}
                spellCheck={false}
                required
              />
              <div className="grid gap-4 sm:grid-cols-2">
                <SelectField
                  control={form.control}
                  name="categoryId"
                  label={t("category")}
                  placeholder={t("choose")}
                  options={categories.map((item) => ({ value: String(item.id), label: item.name }))}
                  required
                />
                <SearchSelectField
                  control={form.control}
                  name="destinationId"
                  label={t("destination")}
                  placeholder={t("noDestination")}
                  description={t("destinationHint")}
                  options={destinations.map((item) => ({ value: String(item.id), label: item.name }))}
                />
              </div>
              <TextareaField control={form.control} name="summary" label={t("summary")} rows={2} maxLength={500} />
              <TextareaField
                control={form.control}
                name="content"
                label={t("body")}
                description={t("wordCount", { count: words })}
                rows={16}
                maxLength={50_000}
                required
              />
              <NumberField
                control={form.control}
                name="readingMinutes"
                label={t("readingMinutes")}
                description={t("readingMinutesHint")}
                min={1}
                max={120}
                className="sm:max-w-60"
              />
            </FieldGroup>
          </PanelBody>
        </Panel>
      </PageColumns>
      <ActionBar info={isDirty ? t("unsaved") : null}>
        <Button variant="outline" asChild>
          <Link href="/admin/guides">{tCommon("cancel")}</Link>
        </Button>
        <Button type="submit" disabled={isSubmitting || !categories.length}>
          {isSubmitting ? <Loader2Icon aria-hidden="true" className="animate-spin" /> : null}
          {tCommon("save")}
        </Button>
      </ActionBar>
    </form>
  );
}

/** New article without `slug`; otherwise edits the published one. */
export function GuideEditorPage({ slug }: { slug?: string }) {
  return slug === undefined ? <NewGuide /> : <ExistingGuide slug={slug} />;
}

function GuideHeading({ title }: { title: string }) {
  const tPages = useTranslations("pages");
  return (
    <PageHeader
      breadcrumb={[{ label: tPages("guides.title"), href: "/admin/guides" }, { label: title }]}
      title={title}
    />
  );
}

/** Lists the form needs before it can show its selects. */
function useGuideOptions() {
  const categories = useGuideCategoriesQuery();
  const destinations = useDestinationsQuery();
  return {
    data:
      categories.data && destinations.data
        ? { categories: categories.data, destinations: destinations.data }
        : undefined,
    error: categories.error ?? destinations.error,
    refetch: () => Promise.all([categories.refetch(), destinations.refetch()]),
  };
}

function NewGuide() {
  const t = useTranslations("guides");
  const options = useGuideOptions();
  return (
    <>
      <GuideHeading title={t("create")} />
      <QueryState query={options} rows={6}>
        {(data) => <GuideForm {...data} />}
      </QueryState>
    </>
  );
}

function ExistingGuide({ slug }: { slug: string }) {
  const t = useTranslations("guides");
  const options = useGuideOptions();
  const article = useGuideQuery(slug);
  const query = {
    data: options.data && article.data ? { ...options.data, article: article.data } : undefined,
    error: article.error ?? options.error,
    refetch: () => Promise.all([options.refetch(), article.refetch()]),
  };
  return (
    <>
      <GuideHeading title={article.data?.title ?? t("edit")} />
      <QueryState query={query} rows={6}>
        {(data) => <GuideForm {...data} />}
      </QueryState>
    </>
  );
}
