import React, { Suspense } from "react";
import type { Metadata } from "next";
import { AuthPageView } from "@/components/AuthPageView";

export const metadata: Metadata = {
  title: "Password Recovery — TextRank",
};

export default function ForgotPasswordPage() {
  return (
    <Suspense>
      <AuthPageView mode="forgot-password" />
    </Suspense>
  );
}
