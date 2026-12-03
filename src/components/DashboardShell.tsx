"use client";

import React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useApp } from "./MotionPrimitives";

const SIDE_LINKS = [
  { href: "/dashboard", label: "Overview" },
  { href: "/history", label: "Report history" },
  { href: "/ai-detector", label: "AI Detector" },
  { href: "/ai-humanizer", label: "AI Humanizer" },
  { href: "/da-checker", label: "DA Checker" },
  { href: "/traffic-checker", label: "Traffic Checker" },
  { href: "/settings", label: "Account settings" },
  { href: "/billing", label: "Plan & billing" },
];

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, setUser, toast } = useApp();

  async function signOut() {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    toast("Signed out");
    router.push("/login");
    router.refresh();
  }

  return (
    <div className="dashgrid">
      <aside className="side">
        <small>WORKSPACE</small>
        {SIDE_LINKS.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={pathname === item.href ? "current" : ""}
          >
            {item.label}
          </Link>
        ))}
        <small>ACCOUNT</small>
        {user ? (
          <button type="button" className="sidelink" onClick={signOut}>
            Sign out
          </button>
        ) : (
          <Link href="/login">Sign in</Link>
        )}
      </aside>
      <div style={{ minWidth: 0 }}>{children}</div>
    </div>
  );
}
