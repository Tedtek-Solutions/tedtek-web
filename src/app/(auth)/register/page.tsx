import type { Metadata } from "next";

import {
  AuthScreen,
} from "@/features/auth/components/auth-screen";

export const metadata: Metadata = {
  title: "Create an account",
  description:
    "Create a Tedtek Solutions account to save and manage your business websites.",
};

export default function RegisterPage() {
  return <AuthScreen mode="register" />;
}