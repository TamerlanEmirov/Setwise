
"use client";

import { useState, type FormEvent } from "react";
import { useAuth } from "@clerk/nextjs";
import { LoaderCircle, X } from "lucide-react";

import { apiRequest } from "@/src/lib/api";
import type { Exercise } from "@/src/types/exercise";

type MuscleGroup = {
  id: string;
  name: string;
  slug: string;
};

type Equipment =
  | "BARBELL"
  | "DUMBBELL"
  | "MACHINE"
  | "CABLE"
  | "BODYWEIGHT"
  | "KETTLEBELL"
  | "OTHER";

type LoadMode = "TOTAL" | "PER_HAND" | "EXTERNAL";

type CreateExerciseResponse = {
  status: "success";
  message: string;
  data: Exercise;
};

type CreateExerciseModalProps = {
  muscleGroups: MuscleGroup[];
  onClose: () => void;
  onCreated: (exercise: Exercise) => void;
};

const equipmentOptions: { value: Equipment; label: string }[] = [
  { value: "BARBELL", label: "Barbell" },
  { value: "DUMBBELL", label: "Dumbbell" },
  { value: "MACHINE", label: "Machine" },
  { value: "CABLE", label: "Cable" },
  { value: "BODYWEIGHT", label: "Bodyweight" },
  { value: "KETTLEBELL", label: "Kettlebell" },
  { value: "OTHER", label: "Other" },
];

const loadModeOptions: { value: LoadMode; label: string }[] = [
  { value: "TOTAL", label: "Total Weight" },
  { value: "PER_HAND", label: "Per Hand" },
  { value: "EXTERNAL", label: "External Weight" },
];

export default function CreateExerciseModal({
  muscleGroups,
  onClose,
  onCreated,
}: CreateExerciseModalProps) {
  const { getToken } = useAuth();

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [equipment, setEquipment] = useState<Equipment>("OTHER");
  const [loadMode, setLoadMode] = useState<LoadMode>("TOTAL");
  const [primaryMuscleId, setPrimaryMuscleId] = useState("");
  const [secondaryMuscleIds, setSecondaryMuscleIds] = useState<string[]>([]);

  function toggleSecondaryMuscle(muscleId: string) {
    setSecondaryMuscleIds((previous) =>
      previous.includes(muscleId)
        ? previous.filter((id) => id !== muscleId)
        : [...previous, muscleId],
    );
  }

  async function handleCreateExercise(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (!primaryMuscleId) {
      setError("Please select a primary muscle.");
      return;
    }

    const token = await getToken();

    if (!token) {
      setError("Authentication token not found.");
      return;
    }

    const muscles = [
      {
        muscleGroupId: primaryMuscleId,
        role: "PRIMARY" as const,
      },
      ...secondaryMuscleIds
        .filter((id) => id !== primaryMuscleId)
        .map((id) => ({
          muscleGroupId: id,
          role: "SECONDARY" as const,
        })),
    ];

    try {
      setIsSubmitting(true);

      const response = await apiRequest<CreateExerciseResponse>(
        "/api/exercises",
        token,
        {
          method: "POST",
          body: JSON.stringify({
            name: name.trim(),
            description: description.trim(),
            equipment,
            loadMode,
            muscles,
          }),
        },
      );

      onCreated(response.data);
      onClose();
    } catch (error) {
      console.error("Failed to create exercise:", error);

      setError(
        error instanceof Error
          ? error.message
          : "Failed to create exercise. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !isSubmitting) {
          onClose();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="create-exercise-title"
        className="flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-xl border border-border bg-card shadow-xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <div>
            <h2
              id="create-exercise-title"
              className="font-semibold tracking-tight"
            >
              Create Custom Exercise
            </h2>

            <p className="mt-1 text-xs text-muted-foreground">
              Add a new exercise to your personal collection.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Close modal"
            className="rounded-md p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-50"
          >
            <X className="size-4" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleCreateExercise} className="space-y-5 overflow-y-auto p-5">
          <div className="space-y-1.5">
            <label htmlFor="exercise-name" className="text-sm font-medium">
              Exercise name
            </label>

            <input
              id="exercise-name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              minLength={2}
              maxLength={50}
              required
              placeholder="e.g. Incline Cable Fly"
              className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm outline-none transition-colors placeholder:text-muted-foreground focus:border-primary"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="exercise-description"
              className="text-sm font-medium"
            >
              Description
              <span className="ml-1 font-normal text-muted-foreground">
                (Optional)
              </span>
            </label>

            <textarea
              id="exercise-description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              maxLength={500}
              rows={3}
              placeholder="Describe how to perform this exercise..."
              className="w-full resize-none rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none transition-colors placeholder:text-muted-foreground focus:border-primary"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label htmlFor="exercise-equipment" className="text-sm font-medium">
                Equipment
              </label>

              <select
                id="exercise-equipment"
                value={equipment}
                onChange={(event) =>
                  setEquipment(event.target.value as Equipment)
                }
                className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm outline-none focus:border-primary"
              >
                {equipmentOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="exercise-load-mode" className="text-sm font-medium">
                Load Mode
              </label>

              <select
                id="exercise-load-mode"
                value={loadMode}
                onChange={(event) =>
                  setLoadMode(event.target.value as LoadMode)
                }
                className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm outline-none focus:border-primary"
              >
                {loadModeOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Primary muscle */}
          <div className="space-y-1.5">
            <label htmlFor="primary-muscle" className="text-sm font-medium">
              Primary Muscle
            </label>

            <select
              id="primary-muscle"
              value={primaryMuscleId}
              onChange={(event) => {
                const nextPrimaryId = event.target.value;

                setPrimaryMuscleId(nextPrimaryId);
                setSecondaryMuscleIds((previous) =>
                  previous.filter((id) => id !== nextPrimaryId),
                );
              }}
              required
              className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm outline-none focus:border-primary"
            >
              <option value="">Select primary muscle</option>

              {muscleGroups.map((muscle) => (
                <option key={muscle.id} value={muscle.id}>
                  {muscle.name}
                </option>
              ))}
            </select>
          </div>

          {/* Secondary muscles */}
          <div className="space-y-2">
            <div>
              <p className="text-sm font-medium">Secondary Muscles</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Select any additional muscles involved.
              </p>
            </div>

            <div className="grid max-h-36 grid-cols-2 gap-2 overflow-y-auto rounded-lg border border-border p-3">
              {muscleGroups
                .filter((muscle) => muscle.id !== primaryMuscleId)
                .map((muscle) => (
                  <label
                    key={muscle.id}
                    className="flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-sm transition-colors hover:bg-muted"
                  >
                    <input
                      type="checkbox"
                      checked={secondaryMuscleIds.includes(muscle.id)}
                      onChange={() => toggleSecondaryMuscle(muscle.id)}
                      className="size-4 accent-primary"
                    />

                    <span>{muscle.name}</span>
                  </label>
                ))}

              {muscleGroups.length === 0 && (
                <p className="col-span-2 text-sm text-muted-foreground">
                  No muscle groups available. Please check your exercise seed
                  data.
                </p>
              )}
            </div>
          </div>

          {error && (
            <p className="rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive">
              {error}
            </p>
          )}

          {/* Actions */}
          <div className="flex justify-end gap-2 border-t border-border pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="h-10 rounded-lg border border-border px-4 text-sm font-medium transition-colors hover:bg-muted disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={isSubmitting || muscleGroups.length === 0}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting && (
                <LoaderCircle className="size-4 animate-spin" />
              )}

              {isSubmitting ? "Creating..." : "Create Exercise"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
