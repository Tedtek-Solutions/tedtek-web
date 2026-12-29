import type { Metadata } from "next";

import {
  ForgotPasswordForm,
} from "@/features/auth/components/forgot-password-form";

export const metadata: Metadata = {
  title: "Forgot password",

  description:
    "Request a password reset link for your Tedtek Solutions account.",

  robots: {
    index: false,
    follow: false,
  },

  referrer: "no-referrer",
};

export default function ForgotPasswordPage() {
  return <ForgotPasswordForm />;
}