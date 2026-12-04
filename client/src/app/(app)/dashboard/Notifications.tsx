
"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@clerk/nextjs";
import {
  Trophy,
  CheckCircle2,
  Info,
  AlertTriangle,
} from "lucide-react";

import { apiRequest } from "@/src/lib/api";

type Notification = {
  id: string;
  type: "success" | "info" | "warning";
  title: string;
  message: string;
  createdAt: string;
};

type NotificationsResponse = {
  status: string;
  data: {
    notifications: Notification[];
  };
};

const notificationStyles = {
  success: {
    icon: Trophy,
    className:
      "border-green-200 bg-green-50/70 text-green-700 dark:border-green-900 dark:bg-green-950/30 dark:text-green-400",
  },
  info: {
    icon: Info,
    className:
      "border-blue-200 bg-blue-50/70 text-blue-700 dark:border-blue-900 dark:bg-blue-950/30 dark:text-blue-400",
  },
  warning: {
    icon: AlertTriangle,
    className:
      "border-amber-200 bg-amber-50/70 text-amber-700 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-400",
  },
};

export default function Notifications() {
  const { getToken, isLoaded, isSignedIn } = useAuth();

  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isLoaded || !isSignedIn) return;

    async function loadNotifications() {
      try {
        const token = await getToken();
        if (!token) return;

        const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;

        const result = await apiRequest<NotificationsResponse>(
          `/api/notifications?timeZone=${encodeURIComponent(timeZone)}`,
          token,
        );

        setNotifications(result.data.notifications);
      } catch (error) {
        console.error("Failed to load notifications:", error);
      } finally {
        setLoading(false);
      }
    }

    loadNotifications();
  }, [getToken, isLoaded, isSignedIn]);

  if (loading) {
    return (
      <section className="space-y-3">
        <div className="h-6 w-40 animate-pulse rounded bg-muted" />
        <div className="h-20 animate-pulse rounded-xl bg-muted" />
      </section>
    );
  }

  return (
    <section className="space-y-4">
      <div>
        <h2 className="text-lg font-semibold tracking-tight">
          Notifications
        </h2>
        <p className="text-sm text-muted-foreground">
          Updates about your training and performance
        </p>
      </div>

      {notifications.length === 0 ? (
        <div className="rounded-xl border border-dashed p-6 text-center">
          <CheckCircle2 className="mx-auto mb-2 size-6 text-muted-foreground" />
          <p className="text-sm font-medium">
            You&apos;re all caught up
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            New training updates will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {notifications.map((notification) => {
            const style = notificationStyles[notification.type];
            const Icon = style.icon;

            return (
              <div
                key={notification.id}
                className={`flex gap-3 rounded-xl border p-4 ${style.className}`}
              >
                <div className="mt-0.5 shrink-0">
                  <Icon className="size-5" />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-sm font-semibold">
                      {notification.title}
                    </h3>

                    <span className="text-xs opacity-70">
                      {new Date(notification.createdAt).toLocaleDateString()}
                    </span>
                  </div>

                  <p className="mt-1 text-sm leading-relaxed opacity-90">
                    {notification.message}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
