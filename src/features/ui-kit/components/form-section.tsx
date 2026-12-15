"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

import { ActionBar } from "@/shared/ui/action-bar";
import { InitialsAvatar } from "@/shared/ui/avatar";
import { Button } from "@/shared/ui/button";
import { FieldGroup } from "@/shared/ui/field";
import { FileDropzone } from "@/shared/ui/file-dropzone";
import { CheckboxField, NumberField, SelectField, TextareaField, TextField } from "@/shared/ui/form/form-fields";
import { OptionCards, PickCards } from "@/shared/ui/option-card";
import { Panel, PanelBody } from "@/shared/ui/panel";
import { SearchableSelect } from "@/shared/ui/searchable-select";
import { rules, type ValidationT } from "@/shared/utils/validation";

import { Sample, Showcase } from "./showcase";

function createSampleSchema(t: ValidationT) {
  return z.object({
    name: rules.requiredText(t, 120),
    phone: rules.phoneVn(t),
    guests: rules.int(t, 1, 500),
    kind: rules.requiredSelect(t),
    note: rules.optionalText(t, 300),
    remind: z.boolean(),
  });
}
type SampleValues = z.infer<ReturnType<typeof createSampleSchema>>;

const KINDS = [
  { value: "tour", label: "Tour trong ngày" },
  { value: "trip", label: "Chuyến đi nhiều ngày" },
  { value: "conference", label: "Hội nghị" },
];
const CHANNELS = [
  { value: "app", title: "Ứng dụng", detail: "Miễn phí" },
  { value: "sms", title: "SMS", detail: "Tính phí theo tin" },
  { value: "email", title: "Email", detail: "Chưa kết nối", disabled: true },
];
const GUIDES = ["Trần Thu Hà", "Lê Quốc Bảo", "Phạm Gia Linh"].map((name) => ({
  value: name,
  title: name,
  detail: "Rảnh trong ngày",
  media: <InitialsAvatar name={name} />,
}));

export function FormSection() {
  const tv = useTranslations("validation");
  const schema = useMemo(() => createSampleSchema(tv), [tv]);
  const form = useForm<SampleValues>({
    resolver: zodResolver(schema),
    // Every field needs a default, even `undefined`; a missing key makes the form dirty from the start.
    defaultValues: { name: "", phone: "", guests: undefined, kind: "", note: "", remind: true },
  });
  const [channel, setChannel] = useState("app");
  const [guides, setGuides] = useState(["Trần Thu Hà"]);
  const [files, setFiles] = useState<string[]>([]);

  return (
    <Showcase id="form" title="Biểu mẫu">
      <form onSubmit={form.handleSubmit(() => toast.success("Đã lưu (chỉ là mẫu)."))} noValidate>
        <Sample name="TextField, NumberField, SelectField, TextareaField, CheckboxField, ActionBar">
          <Panel>
            <PanelBody>
              <FieldGroup className="grid shell:grid-cols-2">
                <TextField
                  control={form.control}
                  name="name"
                  label="Tên sự kiện"
                  placeholder="City tour Hà Nội"
                  required
                />
                <TextField control={form.control} name="phone" label="Số điện thoại" inputMode="tel" required />
                <NumberField
                  control={form.control}
                  name="guests"
                  label="Số người dự kiến"
                  description="Từ 1 đến 500 người."
                  required
                />
                <SelectField
                  control={form.control}
                  name="kind"
                  label="Loại sự kiện"
                  options={KINDS}
                  placeholder="Chọn loại"
                  required
                />
                <TextareaField control={form.control} name="note" label="Ghi chú" className="shell:col-span-2" />
                <CheckboxField
                  control={form.control}
                  name="remind"
                  label="Tự nhắc lịch"
                  description="Gửi trước giờ tập trung 30 phút."
                />
              </FieldGroup>
            </PanelBody>
          </Panel>
          <ActionBar info={form.formState.isDirty ? "Có thay đổi chưa lưu" : "Chưa có thay đổi"}>
            <Button variant="outline" onClick={() => form.reset()}>
              Huỷ
            </Button>
            <Button type="submit">Lưu</Button>
          </ActionBar>
        </Sample>
      </form>

      <div className="grid gap-5 shell:grid-cols-2">
        <Sample name="OptionCards (chọn một)">
          <OptionCards label="Kênh gửi" options={CHANNELS} value={channel} onValueChange={setChannel} />
        </Sample>
        <Sample name="PickCards (chọn nhiều)">
          <PickCards label="Hướng dẫn viên" options={GUIDES} value={guides} onValueChange={setGuides} />
        </Sample>
        <Sample name="FileDropzone">
          <FileDropzone
            title="Kéo file vào đây hoặc bấm để chọn"
            description="Excel .xlsx hoặc .csv, tối đa 5 MB"
            accept=".xlsx,.csv"
            maxSizeMb={5}
            onFiles={(picked) => setFiles(picked.map((file) => file.name))}
          />
          {files.length ? <p role="status">Đã chọn: {files.join(", ")}</p> : null}
        </Sample>
        <Sample name="SearchableSelect">
          <SearchableSelect aria-label="Điểm đến" defaultValue="hn" className="w-full">
            <option value="hn">Hà Nội</option>
            <option value="hl">Hạ Long</option>
            <option value="dl">Đà Lạt</option>
            <option value="dn">Đà Nẵng</option>
          </SearchableSelect>
        </Sample>
      </div>
    </Showcase>
  );
}
