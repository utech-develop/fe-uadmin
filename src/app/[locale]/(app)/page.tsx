import { DashboardPage } from "@/features/events";
import { NoCompanyPage, VerificationGate } from "@/features/organization";
import { getCurrentUser } from "@/shared/auth/session.server";
import { SalePage, TourDashboardPage } from "@/features/tours";
import { pageMetadata } from "@/layouts";

export const generateMetadata = () => pageMetadata("overview");

/**
 * Companies that sell tours get the sales overview, everyone else the events
 * overview; an unverified company first sees what is left to verify.
 */
export default async function Page() {
  const user = await getCurrentUser();
  if (user?.accountType === "sale") return <SalePage name={user.name} />;
  if (user?.accountType === "org" && !user.organization) return <NoCompanyPage />;
  return (
    <VerificationGate>
      <TourDashboardPage fallback={<DashboardPage />} />
    </VerificationGate>
  );
}
