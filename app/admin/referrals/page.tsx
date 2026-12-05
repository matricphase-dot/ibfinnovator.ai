import { notFound, redirect } from "next/navigation";
import { requireReferralAdmin } from "@/lib/security/admin";
import { getSigninUrl } from "@/lib/auth/domain";
import { ReferralsDashboard } from "@/components/ibf/admin/referrals-dashboard";

export const dynamic = "force-dynamic";

export default async function AdminReferralsPage() {
  try {
    await requireReferralAdmin("/admin/referrals");
  } catch (err: any) {
    if (err?.message === "UNAUTHORIZED") {
      redirect(getSigninUrl("/admin/referrals"));
    }
    notFound();
  }

  return <ReferralsDashboard />;
}
