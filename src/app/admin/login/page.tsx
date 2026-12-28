import type { Metadata } from "next";
import { LoginForm } from "@/components/admin/LoginForm";
import { getUiPreferences } from "@/lib/preferences";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Owner Sign In",
  robots: { index: false, follow: false },
};

export default async function AdminLoginPage() {
  const { lang, theme } = await getUiPreferences();
  return <LoginForm lang={lang} theme={theme} />;
}
