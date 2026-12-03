
"use client";

import { useAuth } from "@clerk/nextjs";
import { useState } from "react";

export default function AuthTest() {
  const { getToken, isLoaded, isSignedIn } = useAuth();

  const [result, setResult] = useState("");

  async function syncUser() {
    try {
      const token = await getToken();

      if (!token) {
        setResult("Clerk token tapılmadı.");
        return;
      }

      const response = await fetch(
        "http://localhost:5000/api/auth/sync",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        },
      );

      const data = await response.json();

      setResult(JSON.stringify(data, null, 2));
    } catch (error) {
      console.error(error);
      setResult("Backend bağlantısında xəta baş verdi.");
    }
  }

  if (!isLoaded) {
    return <p>Loading...</p>;
  }

  if (!isSignedIn) {
    return <p>Əvvəlcə Setwise hesabına daxil ol.</p>;
  }

  return (
    <div className="flex flex-col gap-4">
      <button
        onClick={syncUser}
        className="rounded-lg bg-black px-5 py-3 text-white"
      >
        Synchronize User
      </button>

      {result && (
        <pre className="overflow-auto rounded-lg bg-black p-4 text-sm">
          {result}
        </pre>
      )}
    </div>
  );
}
