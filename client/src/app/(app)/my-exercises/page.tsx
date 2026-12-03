
import { Suspense } from "react";
import { auth } from "@clerk/nextjs/server";

import { apiRequest } from "@/src/lib/api";
import type { Exercise, ExercisesResponse } from "@/src/types/exercise";

import MyExercisesClient from "./MyExercisesClient";

type MuscleGroupOption = {
  id: string;
  name: string;
  slug: string;
};

export default function MyExercisesPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[50vh] items-center justify-center">
          <p className="text-sm text-muted-foreground">
            Loading your exercises...
          </p>
        </div>
      }
    >
      <MyExercisesContent />
    </Suspense>
  );
}

async function MyExercisesContent() {
  const { userId, getToken } = await auth();

  if (!userId) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <p className="text-sm text-muted-foreground">
          Please sign in to view your exercises.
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
    const [myExercisesResponse, exercisesResponse] = await Promise.all([
      apiRequest<ExercisesResponse>(
        "/api/my-exercises",
        token,
        { cache: "no-store" },
      ),
      apiRequest<ExercisesResponse>(
        "/api/exercises",
        token,
        { cache: "no-store" },
      ),
    ]);

    // Bütün exercise-lərin muscle məlumatlarından unikal siyahı çıxarırıq
    const muscleGroupMap = new Map<string, MuscleGroupOption>();

    exercisesResponse.data.forEach((exercise: Exercise) => {
      exercise.muscles.forEach((muscle) => {
        muscleGroupMap.set(muscle.muscleGroup.id, muscle.muscleGroup);
      });
    });

    const muscleGroups = Array.from(muscleGroupMap.values()).sort(
      (a, b) => a.name.localeCompare(b.name),
    );

    return (
      <MyExercisesClient
        initialExercises={myExercisesResponse.data}
        muscleGroups={muscleGroups}
      />
    );
  } catch (error) {
    console.error("Failed to fetch my exercises:", error);

    return (
      <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-6">
        <p className="font-medium text-destructive">
          Failed to load your exercises.
        </p>

        <p className="mt-1 text-sm text-muted-foreground">
          Please try again later.
        </p>
      </div>
    );
  }
}
