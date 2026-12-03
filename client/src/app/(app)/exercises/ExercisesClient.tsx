
"use client";

import { useMemo, useState } from "react";
import { useAuth } from "@clerk/nextjs";
import {
  Search,
  Dumbbell,
  Heart,
  LoaderCircle,
} from "lucide-react";

import type { Exercise } from "@/src/types/exercise";
import { getYouTubeEmbedUrl } from "@/src/lib/utils";
import { apiRequest } from "@/src/lib/api";

type ExercisesClientProps = {
  initialExercises: Exercise[];
  initialMyExerciseIds: string[];
};

export default function ExercisesClient({
  initialExercises,
  initialMyExerciseIds,
}: ExercisesClientProps) {
  const { getToken } = useAuth();

  const [search, setSearch] = useState("");

  const [myExerciseIds, setMyExerciseIds] = useState<Set<string>>(
    () => new Set(initialMyExerciseIds),
  );

  const [addingExerciseId, setAddingExerciseId] = useState<string | null>(
    null,
  );

  const [error, setError] = useState<string | null>(null);

  // Filter exercises
  const filteredExercises = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return initialExercises;

    return initialExercises.filter((exercise) => {
      const matchesName = exercise.name
        .toLowerCase()
        .includes(query);

      const matchesMuscle = exercise.muscles.some((muscle) =>
        muscle.muscleGroup.name.toLowerCase().includes(query),
      );

      const matchesEquipment = exercise.equipment
        .toLowerCase()
        .includes(query);

      return matchesName || matchesMuscle || matchesEquipment;
    });
  }, [initialExercises, search]);

  // Add exercise to My Exercises
  async function handleAddExercise(exerciseId: string) {
    // Prevent adding an exercise more than once
    if (myExerciseIds.has(exerciseId)) return;

    try {
      setError(null);
      setAddingExerciseId(exerciseId);

      // Get Clerk authentication token
      const token = await getToken();

      if (!token) {
        throw new Error("Authentication token not found");
      }

      // Send POST request to backend
      await apiRequest(
        `/api/my-exercises/${exerciseId}`,
        token,
        {
          method: "POST",
        },
      );

      // Update local state after successful response
      setMyExerciseIds((previousIds) => {
        const updatedIds = new Set(previousIds);
        updatedIds.add(exerciseId);
        return updatedIds;
      });
    } catch (error) {
      console.error("Failed to add exercise:", error);

      setError(
        error instanceof Error
          ? error.message
          : "Failed to add exercise",
      );
    } finally {
      setAddingExerciseId(null);
    }
  }

  return (
    <section className="space-y-6">
      {/* Page heading */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight">
          Exercise Library
        </h1>

        <p className="mt-1 text-sm text-muted-foreground">
          Explore exercises and find the right movements for your training.
        </p>
      </div>

      {/* Error message */}
      {error && (
        <div className="rounded-lg border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">
          {error}
        </div>
      )}

      {/* Search and count */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-sm">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

          <input
            type="text"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search exercises, muscles..."
            className="h-10 w-full rounded-lg border border-input bg-background pl-9 pr-3 text-sm outline-none transition-colors placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/20"
          />
        </div>

        <p className="text-sm text-muted-foreground">
          {filteredExercises.length} exercises
        </p>
      </div>

      {/* Empty state */}
      {filteredExercises.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border py-16 text-center">
          <Dumbbell className="mx-auto size-8 text-muted-foreground" />

          <h2 className="mt-3 font-semibold">
            No exercises found
          </h2>

          <p className="mt-1 text-sm text-muted-foreground">
            Try searching with a different name or muscle group.
          </p>
        </div>
      ) : (
        /* Exercise cards */
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredExercises.map((exercise) => {
            const isAdded = myExerciseIds.has(exercise.id);
            const isAdding = addingExerciseId === exercise.id;

            return (
              <article
                key={exercise.id}
                className="flex h-full flex-col rounded-xl border border-border bg-card p-5 transition-colors hover:border-primary/40"
              >
                {/* Header */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <Dumbbell className="size-5" />
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="rounded-md bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground">
                      {exercise.equipment.replaceAll("_", " ")}
                    </span>

                    {/* Add to My Exercises */}
                    <button
                      type="button"
                      onClick={() => handleAddExercise(exercise.id)}
                      disabled={isAdded || addingExerciseId !== null}
                      aria-label={
                        isAdded
                          ? "Exercise already added"
                          : "Add exercise to My Exercises"
                      }
                      title={
                        isAdded
                          ? "Added to My Exercises"
                          : "Add to My Exercises"
                      }
                      className={`flex size-9 shrink-0 items-center justify-center rounded-lg border transition-all disabled:cursor-default ${
                        isAdded
                          ? "border-primary/20 bg-primary/10 text-primary"
                          : "border-border bg-background text-muted-foreground hover:border-primary/40 hover:bg-primary/5 hover:text-primary"
                      }`}
                    >
                      {isAdding ? (
                        <LoaderCircle className="size-4 animate-spin" />
                      ) : (
                        <Heart
                          className={`size-[18px] transition-all ${
                            isAdded ? "fill-current" : ""
                          }`}
                        />
                      )}
                    </button>
                  </div>
                </div>

                {/* Exercise information */}
                <h2 className="mt-4 font-semibold tracking-tight">
                  {exercise.name}
                </h2>

                <p className="mt-2 min-h-10 text-sm leading-relaxed text-muted-foreground">
                  {exercise.description ||
                    "No description available."}
                </p>

                {/* Muscle groups */}
                <div className="mt-4 flex flex-wrap gap-2">
                  {exercise.muscles.map((muscle) => (
                    <span
                      key={muscle.muscleGroup.id}
                      className={`rounded-md px-2 py-1 text-xs ${
                        muscle.role === "PRIMARY"
                          ? "bg-primary/10 text-primary"
                          : "bg-muted text-muted-foreground"
                      }`}
                    >
                      {muscle.muscleGroup.name}
                    </span>
                  ))}
                </div>

                <div className="my-4 border-t border-border" />

                {/* Load mode */}
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">
                    Load mode
                  </span>

                  <span className="rounded-md bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground">
                    {exercise.loadMode.replaceAll("_", " ")}
                  </span>
                </div>

                {/* Video */}
                {exercise.videoUrl && (
                  <div className="mt-4 w-full">
                    <div className="mb-2 text-xs font-medium text-muted-foreground">
                      Exercise tutorial
                    </div>

                    <div className="aspect-video w-full overflow-hidden rounded-lg bg-muted">
                      <iframe
                        src={
                          getYouTubeEmbedUrl(exercise.videoUrl) ??
                          undefined
                        }
                        title={`${exercise.name} demonstration`}
                        className="h-full w-full"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                        referrerPolicy="strict-origin-when-cross-origin"
                        allowFullScreen
                      />
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
