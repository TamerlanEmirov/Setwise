
"use client";

import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@clerk/nextjs";
import Link from "next/link";
import {
  Plus,
  Trash2,
  Dumbbell,
  Pencil,
  Check,
  X,
  CalendarDays,
  ChevronRight,
  Loader2,
} from "lucide-react";
import { apiRequest } from "@/src/lib/api";

type Exercise = {
  id: string;
  name: string;
  equipment: string;
  loadMode: string;
};

type PlanItem = {
  id: string;
  exerciseId: string;
  dayOfWeek: number;
  order: number;
  exercise: Exercise;
};

type PlanDay = {
  dayOfWeek: number;
  name: string;
};

type ApiResponse<T> = {
  status: string;
  data: T;
};

const DAY_NAMES = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

export default function WeeklyPlanClient() {
  const { getToken } = useAuth();

  const [days, setDays] = useState<PlanDay[]>([]);
  const [items, setItems] = useState<PlanItem[]>([]);
  const [selectedDay, setSelectedDay] = useState(1);
  const [exercises, setExercises] = useState<Exercise[]>([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [editingName, setEditingName] = useState(false);
  const [dayName, setDayName] = useState("");

  const [showExercisePicker, setShowExercisePicker] = useState(false);
  const [search, setSearch] = useState("");

  const getAuthToken = useCallback(async () => {
    const token = await getToken();
    if (!token) throw new Error("Authentication required");
    return token;
  }, [getToken]);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const token = await getAuthToken();

      const [planResponse, daysResponse, exercisesResponse] =
        await Promise.all([
          apiRequest<ApiResponse<PlanItem[]>>(
            "/api/weekly-plan",
            token,
          ),
          apiRequest<ApiResponse<PlanDay[]>>(
            "/api/weekly-plan/days",
            token,
          ),
          apiRequest<ApiResponse<Exercise[]>>(
            "/api/my-exercises",
            token,
          ),
        ]);

      setItems(planResponse.data);
      setDays(daysResponse.data);
      setExercises(exercisesResponse.data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load weekly plan",
      );
    } finally {
      setLoading(false);
    }
  }, [getAuthToken]);

  useEffect(() => {
  let cancelled = false;

  async function fetchData() {
    try {
      const token = await getAuthToken();

      const [planResponse, daysResponse, exercisesResponse] =
        await Promise.all([
          apiRequest<ApiResponse<PlanItem[]>>("/api/weekly-plan", token),
          apiRequest<ApiResponse<PlanDay[]>>("/api/weekly-plan/days", token),
          apiRequest<ApiResponse<Exercise[]>>("/api/my-exercises", token),
        ]);

      if (cancelled) return;

      setItems(planResponse.data);
      setDays(daysResponse.data);
      setExercises(exercisesResponse.data);
    } catch (err) {
      if (cancelled) return;

      setError(
        err instanceof Error ? err.message : "Failed to load weekly plan",
      );
    } finally {
      if (!cancelled) setLoading(false);
    }
  }

  fetchData();

  return () => {
    cancelled = true;
  };
}, [getAuthToken]);

  const selectedDayData = days.find(
    (day) => day.dayOfWeek === selectedDay,
  );

  const selectedItems = items
    .filter((item) => item.dayOfWeek === selectedDay)
    .sort((a, b) => a.order - b.order);

  const availableExercises = exercises.filter(
    (exercise) =>
      !selectedItems.some((item) => item.exerciseId === exercise.id) &&
      exercise.name.toLowerCase().includes(search.toLowerCase()),
  );

  async function handleAddExercise(exerciseId: string) {
    try {
      setSaving(true);
      const token = await getAuthToken();

      const response = await apiRequest<ApiResponse<PlanItem>>(
        "/api/weekly-plan",
        token,
        {
          method: "POST",
          body: JSON.stringify({
            exerciseId,
            dayOfWeek: selectedDay,
          }),
        },
      );

      setItems((current) => [...current, response.data]);
      setShowExercisePicker(false);
      setSearch("");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to add exercise",
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteItem(itemId: string) {
    try {
      setSaving(true);
      const token = await getAuthToken();

      await apiRequest<ApiResponse<{ id: string }>>(
        `/api/weekly-plan/${itemId}`,
        token,
        { method: "DELETE" },
      );

      setItems((current) =>
        current.filter((item) => item.id !== itemId),
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to remove exercise",
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleSaveDayName() {
    const cleanName = dayName.trim();

    if (!cleanName || cleanName.length > 30) return;

    try {
      setSaving(true);
      const token = await getAuthToken();

      const response = await apiRequest<ApiResponse<PlanDay>>(
        `/api/weekly-plan/days/${selectedDay}`,
        token,
        {
          method: "PATCH",
          body: JSON.stringify({ name: cleanName }),
        },
      );

      setDays((current) =>
        current.map((day) =>
          day.dayOfWeek === selectedDay ? response.data : day,
        ),
      );

      setEditingName(false);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to rename day",
      );
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
    );
  }

  if (error && days.length === 0) {
    return (
      <div className="rounded-xl border border-destructive/20 bg-destructive/5 p-5 text-sm text-destructive">
        {error}
        <button
          onClick={loadData}
          className="ml-3 font-medium underline"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <section className="space-y-7 pb-10">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <CalendarDays className="h-4 w-4" />
          Training schedule
        </div>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight">
          Weekly Plan
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Organize your exercises across the week.
        </p>
      </div>

     
{/* Week selector */}
<div className="grid grid-cols-7 gap-1 sm:gap-2">
  {DAY_NAMES.map((defaultName, index) => {
    const dayNumber = index + 1;

    const count = items.filter(
      (item) => item.dayOfWeek === dayNumber,
    ).length;

    const active = selectedDay === dayNumber;

    return (
      <button
        key={dayNumber}
        onClick={() => {
          setSelectedDay(dayNumber);
          setEditingName(false);
          setShowExercisePicker(false);
        }}
        className={`flex min-w-0 min-h-[76px] flex-col items-center justify-center gap-3 rounded-xl border px-1 py-2 transition-colors ${
          active
            ? "border-primary bg-primary/5 text-primary"
            : "bg-card hover:bg-muted/50"
        }`}
      >
        <span className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground sm:text-xs">
          {defaultName.slice(0, 3)}
        </span>

        <span
          className={`size-1.5 rounded-full ${
            count > 0
              ? "bg-primary"
              : "bg-muted-foreground/25"
          }`}
        />
      </button>
    );
  })}
</div>


      {/* Selected day */}
      <div className="rounded-xl border bg-card">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b p-5">
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Day {selectedDay}
            </p>

            {editingName ? (
              <div className="mt-2 flex items-center gap-2">
                <input
                  autoFocus
                  value={dayName}
                  onChange={(event) => setDayName(event.target.value)}
                  maxLength={30}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") handleSaveDayName();
                    if (event.key === "Escape") setEditingName(false);
                  }}
                  className="h-9 w-48 rounded-lg border bg-background px-3 text-lg font-semibold outline-none focus:ring-2 focus:ring-primary/30"
                />
                <button
                  onClick={handleSaveDayName}
                  disabled={saving}
                  className="rounded-lg p-2 text-primary hover:bg-primary/10"
                  aria-label="Save day name"
                >
                  <Check className="h-4 w-4" />
                </button>
                <button
                  onClick={() => setEditingName(false)}
                  className="rounded-lg p-2 text-muted-foreground hover:bg-muted"
                  aria-label="Cancel editing"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <div className="mt-1 flex items-center gap-2">
                <h2 className="text-xl font-semibold">
                  {selectedDayData?.name || DAY_NAMES[selectedDay - 1]}
                </h2>
                <button
                  onClick={() => {
                    setDayName(
                      selectedDayData?.name || DAY_NAMES[selectedDay - 1],
                    );
                    setEditingName(true);
                  }}
                  className="rounded-md p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
                  aria-label="Rename day"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
              </div>
            )}

            <p className="mt-1 text-sm text-muted-foreground">
              {selectedItems.length} exercises planned
            </p>
          </div>

          <button
            onClick={() => setShowExercisePicker((current) => !current)}
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
          >
            <Plus className="h-4 w-4" />
            Add exercise
          </button>
        </div>

        {/* Exercise picker */}
        {showExercisePicker && (
          <div className="border-b bg-muted/20 p-5">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-sm font-semibold">
                Choose from My Exercises
              </h3>
              <button
                onClick={() => setShowExercisePicker(false)}
                className="rounded-md p-1 text-muted-foreground hover:bg-muted"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search exercises..."
              className="mb-3 h-10 w-full rounded-lg border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-primary/30"
            />

            <div className="max-h-64 space-y-1 overflow-y-auto">
              {availableExercises.length > 0 ? (
                availableExercises.map((exercise) => (
                  <button
                    key={exercise.id}
                    disabled={saving}
                    onClick={() => handleAddExercise(exercise.id)}
                    className="flex w-full items-center justify-between rounded-lg p-3 text-left transition-colors hover:bg-muted"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-background">
                        <Dumbbell className="h-4 w-4 text-muted-foreground" />
                      </div>
                      <div>
                        <p className="text-sm font-medium">
                          {exercise.name}
                        </p>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          {exercise.equipment.replaceAll("_", " ")}
                        </p>
                      </div>
                    </div>
                    <Plus className="h-4 w-4 text-primary" />
                  </button>
                ))
              ) : (
                <p className="py-8 text-center text-sm text-muted-foreground">
                  No available exercises found.
                </p>
              )}
            </div>
          </div>
        )}

        {/* Exercise list */}
        <div className="p-5">
          {selectedItems.length > 0 ? (
            <div className="space-y-2">
              {selectedItems.map((item, index) => (
                <div
                  key={item.id}
                  className="group flex items-center gap-3 rounded-lg border p-3 transition-colors hover:bg-muted/30"
                >
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-muted text-sm font-semibold text-muted-foreground">
                    {index + 1}
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">
                      {item.exercise.name}
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {item.exercise.equipment.replaceAll("_", " ")}
                    </p>
                  </div>

                  <Link
                    href={`/my-exercises/${item.exerciseId}`}
                    className="rounded-md p-2 text-muted-foreground opacity-0 transition hover:bg-muted hover:text-foreground group-hover:opacity-100"
                    aria-label="View exercise"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </Link>

                  <button
                    onClick={() => handleDeleteItem(item.id)}
                    disabled={saving}
                    className="rounded-md p-2 text-muted-foreground transition hover:bg-destructive/10 hover:text-destructive"
                    aria-label="Remove exercise"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-14 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-muted">
                <Dumbbell className="h-5 w-5 text-muted-foreground" />
              </div>
              <h3 className="mt-4 text-sm font-semibold">
                No exercises planned
              </h3>
              <p className="mt-1 max-w-xs text-sm text-muted-foreground">
                Add exercises from My Exercises to build this day&apos;s plan.
              </p>
              <button
                onClick={() => setShowExercisePicker(true)}
                className="mt-4 text-sm font-medium text-primary hover:underline"
              >
                Add your first exercise
              </button>
            </div>
          )}
        </div>
      </div>

      {error && (
        <p className="text-sm text-destructive">{error}</p>
      )}
    </section>
  );
}
