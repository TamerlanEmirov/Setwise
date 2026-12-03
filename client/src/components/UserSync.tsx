
"use client";

import { useAuth } from "@clerk/nextjs";
import { useEffect } from "react";
import { syncUser } from "../lib/user";

export default function UserSync() {
  const { getToken, isLoaded, isSignedIn } = useAuth();

  useEffect(() => {
    if (!isLoaded || !isSignedIn) return;

    async function synchronize() {
      try {
        const token = await getToken();

        if (!token) return;

        const response = await syncUser(token);

        console.log("Setwise user:", response.user);
      } catch (error) {
        console.error("User synchronization failed:", error);
      }
    }

    synchronize();
  }, [isLoaded, isSignedIn, getToken]);

  return null;
}
