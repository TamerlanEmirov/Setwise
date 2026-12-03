
import { Suspense } from "react";
import { auth } from "@clerk/nextjs/server";

import ExercisesClient from "./ExercisesClient";
import type {
  ExercisesResponse,
} from "@/src/types/exercise";
import { apiRequest } from "@/src/lib/api";

export default function ExercisesPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[50vh] items-center justify-center">
          <p className="text-sm text-muted-foreground">
            Loading exercises...
          </p>
        </div>
      }
    >
      <ExercisesContent />
    </Suspense>
  );
}

async function ExercisesContent() {
  const { userId, getToken } = await auth();

  if (!userId) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <p className="text-sm text-muted-foreground">
          Please sign in to view exercises.
        </p>
      </div>
    );
  }

  const token = await getToken();

  if (!token) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <p className="text-sm text-destructive">
          Authentication token not found.
        </p>
      </div>
    );
  }

  try {
    // Fetch both exercise lists in parallel
    const [exercisesResponse, myExercisesResponse] =
      await Promise.all([
        apiRequest<ExercisesResponse>(
          "/api/exercises",
          token,
          {
            cache: "no-store",
          },
        ),

        apiRequest<ExercisesResponse>(
          "/api/my-exercises",
          token,
          {
            cache: "no-store",
          },
        ),
      ]);

    // Extract IDs of already added exercises
    const myExerciseIds = myExercisesResponse.data.map(
      (exercise) => exercise.id,
    );

    return (
      <ExercisesClient
        initialExercises={exercisesResponse.data}
        initialMyExerciseIds={myExerciseIds}
      />
    );
  } catch (error) {
    console.error("Failed to fetch exercises:", error);

    return (
      <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-6">
        <p className="font-medium text-destructive">
          Failed to load exercises.
        </p>

        <p className="mt-1 text-sm text-muted-foreground">
          Please try again later.
        </p>
      </div>
    );
  }
}
