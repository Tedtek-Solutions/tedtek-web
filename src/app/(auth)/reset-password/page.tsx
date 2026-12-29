import type { Metadata } from "next";

import {
  ResetPasswordView,
} from "@/features/auth/components/reset-password-view";

export const metadata: Metadata = {
  title: "Reset password",

  description:
    "Choose a new password for your Tedtek Solutions account.",

  robots: {
    index: false,
    follow: false,
  },

  referrer: "no-referrer",
};

export default function ResetPasswordPage() {
  return <ResetPasswordView />;
}