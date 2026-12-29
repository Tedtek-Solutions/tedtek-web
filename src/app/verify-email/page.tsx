import type { Metadata } from "next";

import {
  VerifyEmailView,
} from "@/features/auth/components/verify-email-view";

export const metadata: Metadata = {
  title: "Verify your email",

  description:
    "Verify your email address to continue using Tedtek Solutions.",

  robots: {
    index: false,
    follow: false,
  },

  referrer: "no-referrer",
};

export default function VerifyEmailPage() {
  return <VerifyEmailView />;
}