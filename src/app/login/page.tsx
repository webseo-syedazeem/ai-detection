import React, { Suspense } from "react";
import type { Metadata } from "next";
import { AuthPageView } from "@/components/AuthPageView";

export const metadata: Metadata = {
  title: "Log in — TextRank",
};

export default function LoginPage() {
  return (
    <Suspense>
      <AuthPageView mode="login" />
    </Suspense>
  );
}
