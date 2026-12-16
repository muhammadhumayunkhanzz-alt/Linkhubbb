import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthScreen } from "@/components/auth-screen";
import { getCurrentUser } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Create your free account",
  description:
    "Sign up for Linkhub free. Claim your username, add your links and share one beautiful URL everywhere.",
  robots: { index: false, follow: true },
};

export default async function SignupPage() {
  const user = await getCurrentUser().catch(() => null);
  if (user) redirect("/dashboard");
  return (
    <main id="main">
      <AuthScreen mode="signup" />
    </main>
  );
}
