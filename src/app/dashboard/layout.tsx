import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Dashboard - TalentProof",
  description: "Your personalized skill dashboard",
};

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
