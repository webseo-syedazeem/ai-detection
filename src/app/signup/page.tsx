import React, { Suspense } from "react";
import type { Metadata } from "next";
import { AuthPageView } from "@/components/AuthPageView";

export const metadata: Metadata = {
  title: "Sign up — TextRank",
};

export default function SignupPage() {
  return (
    <Suspense>
      <AuthPageView mode="signup" />
    </Suspense>
  );
}
