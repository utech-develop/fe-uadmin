"use client";

import { PencilIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";

import type { Employee } from "@/shared/api/contract";
import { usePermission } from "@/shared/auth/use-permission";
import { settingName, useSettingsQuery } from "@/shared/data/company";
import { useEnumLabel } from "@/shared/hooks/use-enum-label";
import { InitialsAvatar } from "@/shared/ui/avatar";
import { Button } from "@/shared/ui/button";
import { DescriptionList } from "@/shared/ui/description-list";
import { QueryState } from "@/shared/ui/feedback/query-state";
import { PageColumns } from "@/shared/ui/page-columns";
import { PageHeader } from "@/shared/ui/page-header";
import { Panel, PanelBody, PanelHeader } from "@/shared/ui/panel";
import { PhoneLink } from "@/shared/ui/phone-link";
import { StatusBadge } from "@/shared/ui/status-badge";
import { maskEmail } from "@/shared/utils/format";

import { useEmployeeQuery } from "../api/queries";
import { MonthCalendar, TaskPanel, UpcomingPanel } from "../components/employee-panels";
import { EmployeeDialog } from "../components/staff-dialogs";

function EmployeeBody({ employee }: { employee: Employee }) {
  const t = useTranslations("staff");
  const roleLabel = useEnumLabel("employeeRole");
  const settings = useSettingsQuery();
  const canManage = usePermission("staff:manage");
  const [editing, setEditing] = useState(false);
  const department = settingName(settings.data, employee.departmentId);
  const position = settingName(settings.data, employee.positionId);
  return (
    <>
      <PageHeader
        breadcrumb={[{ label: t("title"), href: "/hr/staff" }, { label: employee.fullName }]}
        media={<InitialsAvatar name={employee.fullName} tone="accent" className="size-12 text-base" />}
        title={employee.fullName}
        badges={<StatusBadge name="employeeStatus" value={employee.status} />}
        description={[employee.code, position, department].filter(Boolean).join(" · ")}
        actions={
          canManage && employee.accessRole !== "OWNER" ? (
            <Button variant="outline" onClick={() => setEditing(true)}>
              <PencilIcon aria-hidden="true" />
              {t("change")}
            </Button>
          ) : undefined
        }
      />
      <PageColumns
        aside={
          <>
            <Panel>
              <PanelHeader title={t("information")} />
              <PanelBody>
                <DescriptionList
                  items={[
                    {
                      label: t("phone"),
                      value: employee.phone ? (
                        <PhoneLink phone={employee.phone} name={employee.fullName} reveal={canManage} />
                      ) : (
                        "—"
                      ),
                    },
                    {
                      label: t("email"),
                      value: (
                        <span className="break-all">
                          {(canManage ? employee.email : maskEmail(employee.email)) || "—"}
                        </span>
                      ),
                    },
                    { label: t("role"), value: roleLabel(employee.accessRole) },
                    { label: t("department"), value: department || "—" },
                    { label: t("position"), value: position || "—" },
                  ]}
                />
              </PanelBody>
            </Panel>
            <UpcomingPanel employeeId={employee.id} />
          </>
        }
      >
        <TaskPanel employeeId={employee.id} />
        <MonthCalendar employee={employee} />
      </PageColumns>
      {editing ? <EmployeeDialog employee={employee} open onOpenChange={setEditing} /> : null}
    </>
  );
}

export function StaffDetailPage({ id }: { id: string }) {
  const query = useEmployeeQuery(Number(id));
  return (
    <QueryState query={query} rows={8}>
      {(employee) => <EmployeeBody employee={employee} />}
    </QueryState>
  );
}
