
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useClerk } from "@clerk/nextjs";
import {
  CalendarCheck,
  Dumbbell,
  LayoutDashboard,
  Library,
  LogOut,
} from "lucide-react";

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
    icon: Dumbbell,
  },
  {
    label: "Weekly Plan",
    href: "/weekly-plan",
    icon: CalendarCheck,
  },
];

export default function MobileNavbar() {
  const pathname = usePathname();
  const { signOut } = useClerk();

  return (
    <nav className="fixed inset-x-0 bottom-0 z-50 border-t border-border bg-background/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden">
      <div className="mx-auto flex h-16 max-w-lg items-center justify-around px-2">
        {navigation.map((item) => {
          const Icon = item.icon;

          const isActive =
            pathname === item.href ||
            pathname.startsWith(`${item.href}/`);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex min-w-0 flex-1 flex-col items-center justify-center gap-1 py-2 text-xs font-medium transition-colors ${
                isActive
                  ? "text-primary"
                  : "text-muted-foreground"
              }`}
            >
              <Icon className="size-5" />
              <span>{item.label}</span>
            </Link>
          );
        })}

        {/* Logout */}
        <button
          onClick={() => signOut({ redirectUrl: "/" })}
          className="flex min-w-0 flex-1 flex-col items-center justify-center gap-1 py-2 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          <LogOut className="size-5" />
          <span>Logout</span>
        </button>
      </div>
    </nav>
  );
}
