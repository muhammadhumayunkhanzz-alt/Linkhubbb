import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthScreen } from "@/components/auth-screen";
import { getCurrentUser } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Log in",
  description: "Sign in to your Linkhub account to manage your links, page design and analytics.",
  robots: { index: false, follow: true },
};

export default async function LoginPage() {
  const user = await getCurrentUser().catch(() => null);
  if (user) redirect("/dashboard");
  return (
    <main id="main">
      <AuthScreen mode="login" />
    </main>
  );
}
