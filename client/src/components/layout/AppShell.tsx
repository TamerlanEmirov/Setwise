
import AppNavbar from "./AppNavbar";
import MobileNavbar from "./MobileNavbar";
import { Suspense } from "react";
type AppShellProps = {
  children: React.ReactNode;
};

export default function AppShell({ children }: AppShellProps) {
  return (
    <div className="min-h-screen bg-background">
      <Suspense fallback={<div className="hidden h-16 md:block" />}>
  <AppNavbar />
</Suspense>


      <main className="mx-auto min-h-[calc(100vh-4rem)] w-full max-w-7xl px-4 py-6 pb-24 sm:px-6 lg:px-8 md:pb-8">
        {children}
      </main>

      <Suspense fallback={null}>
  <MobileNavbar />
</Suspense>
    </div>
  );
}
