
"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CalendarCheck,
  LayoutDashboard,
  Library,
  LogOut,
} from "lucide-react";
import { UserButton, useClerk } from "@clerk/nextjs";

import ThemeToggle from "./ThemeToggle";

const navigation = [
  {
    label: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    label: "Exercises",
    href: "/exercises",
    icon: Library,
  },
  {
    label: "My Exercises",
    href: "/my-exercises",
    icon: Library,
  },
  {
    label: "Weekly Plan",
    href: "/weekly-plan",
    icon: CalendarCheck,
  },
];

export default function AppNavbar() {
  const pathname = usePathname();
  const { signOut } = useClerk();

  return (
    <header className="sticky top-0 z-50 hidden border-b border-border bg-background/95 backdrop-blur md:block">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6 lg:px-8">
        {/* Logo */}
        <Link href="/dashboard" className="flex items-center gap-2">
          <div className="size-9 overflow-hidden rounded-lg">
            <Image
              src="/icons/icon-192.png"
              alt="Setwise"
              width={36}
              height={36}
              className="size-full object-cover"
            />
          </div>

          <span className="text-xl font-bold tracking-tight">
            Setwise
          </span>
        </Link>

        {/* Navigation */}
        <nav className="flex items-center gap-1">
          {navigation.map((item) => {
            const Icon = item.icon;

            const isActive =
              pathname === item.href ||
              pathname.startsWith(`${item.href}/`);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-accent text-accent-foreground"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                <Icon className="size-[18px]" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-3">
          <ThemeToggle />

          <button
            onClick={() => signOut({ redirectUrl: "/" })}
            className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <LogOut className="size-4" />
            Logout
          </button>

          <div className="border-l border-border pl-3">
            <UserButton />
          </div>
        </div>
      </div>
    </header>
  );
}
