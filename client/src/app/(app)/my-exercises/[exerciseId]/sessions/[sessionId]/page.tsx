import { Suspense } from "react";
import SessionClient from "./SessionClient";
import { LoaderCircle } from "lucide-react";

interface PageProps {
  params: Promise<{
    exerciseId: string;
    sessionId: string;
  }>;
}

async function SessionContent({ params }: PageProps) {
  const { exerciseId, sessionId } = await params;

  return (
    <SessionClient
      exerciseId={exerciseId}
      sessionId={sessionId}
    />
  );
}

export default function SessionPage({ params }: PageProps) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-64 items-center justify-center">
          <LoaderCircle className="size-6 animate-spin text-muted-foreground" />
        </div>
      }
    >
      <SessionContent params={params} />
    </Suspense>
  );
}