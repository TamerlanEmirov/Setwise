
import { Suspense } from "react";
import { auth } from "@clerk/nextjs/server";
import { SignInButton, SignUpButton } from "@clerk/nextjs";
import { redirect } from "next/navigation";

async function HomeContent() {
  const { userId } = await auth();

  if (userId) {
    redirect("/dashboard");
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-zinc-50 p-8">
      <div className="w-full max-w-md space-y-8 text-center">
        <div className="space-y-2">
          <h1 className="text-4xl font-bold tracking-tight text-zinc-900">
            Setwise
          </h1>
          <p className="text-zinc-500">
            Track your progress. Build your strength.
          </p>
        </div>

        <div className="flex flex-col gap-3">
          <SignInButton mode="modal">
            <button className="w-full rounded-lg bg-zinc-900 px-5 py-3 font-medium text-white hover:bg-zinc-800">
              Sign In
            </button>
          </SignInButton>

          <SignUpButton mode="modal">
            <button className="w-full rounded-lg border border-zinc-300 bg-white px-5 py-3 font-medium text-zinc-900 hover:bg-zinc-100">
              Sign Up
            </button>
          </SignUpButton>
        </div>
      </div>
    </main>
  );
}

export default function Home() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center">
          <p className="text-sm text-zinc-500">Loading Setwise...</p>
        </main>
      }
    >
      <HomeContent />
    </Suspense>
  );
}
