
"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useAuth } from "@clerk/nextjs";
import {
  Dumbbell,
  Plus,
  Search,
  ArrowRight,
  Trash2,
  LoaderCircle,
} from "lucide-react";

import { apiRequest } from "@/src/lib/api";
import type { Exercise } from "@/src/types/exercise";
import CreateExerciseModal from "./components/CreateExerciseModal";

type MuscleGroup = {
  id: string;
  name: string;
  slug: string;
};

type MyExercisesClientProps = {
  initialExercises: Exercise[];
  muscleGroups: MuscleGroup[];
};

export default function MyExercisesClient({
  initialExercises,
  muscleGroups,
}: MyExercisesClientProps) {
  const { getToken } = useAuth();

  const [exercises, setExercises] = useState(initialExercises);
  const [search, setSearch] = useState("");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [removingId, setRemovingId] = useState<string | null>(null);

  // Search exercises
  const filteredExercises = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return exercises;

    return exercises.filter((exercise) => {
      const searchableContent = [
        exercise.name,
        exercise.description ?? "",
        exercise.equipment,
        exercise.loadMode,
        ...exercise.muscles.map(
          (muscle) => muscle.muscleGroup.name,
        ),
      ]
        .join(" ")
        .toLowerCase();

      return searchableContent.includes(query);
    });
  }, [exercises, search]);

  const hasExercises = exercises.length > 0;
  const hasResults = filteredExercises.length > 0;

  // Remove exercise from personal collection
  async function handleRemoveExercise(exerciseId: string) {
    const token = await getToken();

    if (!token) return;

    try {
      setRemovingId(exerciseId);

      await apiRequest(
        `/api/my-exercises/${exerciseId}`,
        token,
        {
          method: "DELETE",
        },
      );

      setExercises((previous) =>
        previous.filter((exercise) => exercise.id !== exerciseId),
      );
    } catch (error) {
      console.error("Failed to remove exercise:", error);
    } finally {
      setRemovingId(null);
    }
  }

  return (
    <section className="space-y-7">
      {/* Page heading */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            My Exercises
          </h1>

          <p className="mt-1 text-sm text-muted-foreground">
            Manage your personal exercise collection.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsModalOpen(true)}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
        >
          <Plus className="size-4" />
          Create Exercise
        </button>
      </div>

      {/* Search and collection information */}
      {hasExercises && (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:max-w-sm">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search your exercises..."
              className="h-10 w-full rounded-lg border border-border bg-background pl-9 pr-3 text-sm outline-none transition-colors placeholder:text-muted-foreground focus:border-primary"
            />
          </div>

          <p className="text-sm text-muted-foreground">
            <span className="font-semibold text-foreground">
              {exercises.length}
            </span>{" "}
            {exercises.length === 1 ? "exercise" : "exercises"} in your
            collection
          </p>
        </div>
      )}

      {/* Empty collection */}
      {!hasExercises && (
        <div className="flex flex-col items-center rounded-xl border border-dashed border-border px-5 py-16 text-center">
          <div className="flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <Dumbbell className="size-7" />
          </div>

          <h2 className="mt-5 text-lg font-semibold tracking-tight">
            Your collection is empty
          </h2>

          <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
            Add exercises from the exercise library or create your own
            custom exercises to build your personal collection.
          </p>

          <Link
            href="/exercises"
            className="mt-5 inline-flex h-10 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
          >
            Explore Exercises
            <ArrowRight className="size-4" />
          </Link>
        </div>
      )}

      {/* No search results */}
      {hasExercises && !hasResults && (
        <div className="rounded-xl border border-dashed border-border px-5 py-12 text-center">
          <Search className="mx-auto size-7 text-muted-foreground" />

          <h2 className="mt-3 font-semibold">
            No exercises found
          </h2>

          <p className="mt-1 text-sm text-muted-foreground">
            Try searching with a different name or muscle group.
          </p>

          <button
            type="button"
            onClick={() => setSearch("")}
            className="mt-4 text-sm font-medium text-primary hover:underline"
          >
            Clear search
          </button>
        </div>
      )}

      {/* Exercise cards */}
      {hasResults && (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filteredExercises.map((exercise) => (
            <article
              key={exercise.id}
              className="group flex flex-col rounded-xl border border-border bg-card p-5 transition-colors hover:border-primary/40"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Dumbbell className="size-5" />
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleRemoveExercise(exercise.id)}
                    disabled={removingId === exercise.id}
                    aria-label={`Remove ${exercise.name}`}
                    title="Remove from My Exercises"
                    className="flex size-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive disabled:opacity-50"
                  >
                    {removingId === exercise.id ? (
                      <LoaderCircle className="size-4 animate-spin" />
                    ) : (
                      <Trash2 className="size-4" />
                    )}
                  </button>

                  <span className="rounded-md bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground">
                    {exercise.equipment.replaceAll("_", " ")}
                  </span>
                </div>
              </div>

             <Link
  href={`/my-exercises/${exercise.id}`}
  className="mt-4 block rounded-md outline-none focus-visible:ring-2 focus-visible:ring-primary"
>
  <h2 className="font-semibold tracking-tight transition-colors group-hover:text-primary">
    {exercise.name}
  </h2>

  <p className="mt-2 min-h-10 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
    {exercise.description || "No description available."}
  </p>
</Link>

              <div className="mt-4 flex flex-wrap gap-2">
                {exercise.muscles.map((muscle) => (
                  <span
                    key={muscle.muscleGroup.id}
                    className={`rounded-md px-2 py-1 text-xs font-medium ${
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

              <div className="mt-auto flex items-center justify-between">
                <span className="text-xs text-muted-foreground">
                  Load mode
                </span>

                <span className="rounded-md bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground">
                  {exercise.loadMode.replaceAll("_", " ")}
                </span>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Create exercise modal */}
      {isModalOpen && (
        <CreateExerciseModal
          muscleGroups={muscleGroups}
          onClose={() => setIsModalOpen(false)}
          onCreated={(exercise) => {
            setExercises((previous) => [exercise, ...previous]);
          }}
        />
      )}
    </section>
  );
}
