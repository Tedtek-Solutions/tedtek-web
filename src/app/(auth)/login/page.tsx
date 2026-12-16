import type { Metadata } from "next";

import { AuthScreen } from "@/features/auth/components/auth-screen";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to your Tedtek Solutions account.",
};

export default function LoginPage() {
  return <AuthScreen mode="login" />;
}