
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Check,
  Dumbbell,
  LoaderCircle,
  Plus,
  Save,
  Trash2,
} from "lucide-react";

import { apiRequest } from "@/src/lib/api";

type ExerciseSet = {
  id: string;
  setNumber: number;
  weightKg: number | string;
  reps: number;
  rir: number | null;
  isWarmup: boolean;
};

type Session = {
  id: string;
  performedAt: string;
  notes: string | null;
  status: "IN_PROGRESS" | "COMPLETED";
  exercise: {
    id: string;
    name: string;
  };
  sets: ExerciseSet[];
};

type ApiResponse<T> = {
  status: "success";
  data: T;
};

type Props = {
  exerciseId: string;
  sessionId: string;
};

const inputClass =
  "h-10 w-full rounded-lg border border-border bg-background px-3 text-sm outline-none focus:border-primary";


  function toLocalDateInput(value: string | Date) {
  const date = new Date(value);

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}
export default function SessionClient({
  exerciseId,
  sessionId,
}: Props) {
  const { getToken } = useAuth();
  const router = useRouter();

  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [weight, setWeight] = useState("");
  const [reps, setReps] = useState("");
  const [rir, setRir] = useState("");
  const [isWarmup, setIsWarmup] = useState(false);
const [sessionDate, setSessionDate] = useState("");
  const [notes, setNotes] = useState("");
  const [editingSetId, setEditingSetId] = useState<string | null>(null);
  const [editWeight, setEditWeight] = useState("");
  const [editReps, setEditReps] = useState("");
  const [editRir, setEditRir] = useState("");
  const [editWarmup, setEditWarmup] = useState(false);

  const getAuthToken = useCallback(async () => {
    const token = await getToken();
    if (!token) throw new Error("Authentication required");
    return token;
  }, [getToken]);


const loadSession = useCallback(async () => {
  try {
    setLoading(true);
    setError("");

    const token = await getAuthToken();
    const response = await apiRequest<ApiResponse<Session>>(
      `/api/sessions/${sessionId}`,
      token,
    );

    setSession(response.data);
    setNotes(response.data.notes ?? "");
    setSessionDate(toLocalDateInput(response.data.performedAt));
  } catch (err) {
    setError(
      err instanceof Error ? err.message : "Failed to load session",
    );
  } finally {
    setLoading(false);
  }
}, [getAuthToken, sessionId]);

useEffect(() => {
  let cancelled = false;

  async function fetchSession() {
    try {
      setError("");

      const token = await getAuthToken();
      const response = await apiRequest<ApiResponse<Session>>(
        `/api/sessions/${sessionId}`,
        token,
      );

      if (cancelled) return;

      setSession(response.data);
      setNotes(response.data.notes ?? "");
      setSessionDate(toLocalDateInput(response.data.performedAt));
    } catch (err) {
      if (cancelled) return;

      setError(
        err instanceof Error ? err.message : "Failed to load session",
      );
    } finally {
      if (!cancelled) {
        setLoading(false);
      }
    }
  }

  fetchSession();

  return () => {
    cancelled = true;
  };
}, [getAuthToken, sessionId]);



  async function handleAddSet() {
    if (!weight || !reps || Number(weight) < 0 || Number(reps) <= 0) {
      setError("Enter a valid weight and rep count.");
      return;
    }

    try {
      setSaving(true);
      setError("");

      const token = await getAuthToken();

      await apiRequest<ApiResponse<ExerciseSet>>(
        `/api/sessions/${sessionId}/sets`,
        token,
        {
          method: "POST",
          body: JSON.stringify({
            setNumber:
              Math.max(0, ...(session?.sets.map((set) => set.setNumber) ?? [])) + 1,
            weightKg: Number(weight),
            reps: Number(reps),
            rir: rir === "" ? null : Number(rir),
            isWarmup,
          }),
        },
      );

      setWeight("");
      setReps("");
      setRir("");
      setIsWarmup(false);

      await loadSession();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to add set");
    } finally {
      setSaving(false);
    }
  }

  function startEditing(set: ExerciseSet) {
    setEditingSetId(set.id);
    setEditWeight(String(set.weightKg));
    setEditReps(String(set.reps));
    setEditRir(set.rir === null ? "" : String(set.rir));
    setEditWarmup(set.isWarmup);
  }

  async function handleUpdateSet(setId: string) {
    try {
      setSaving(true);
      setError("");

      const token = await getAuthToken();

      await apiRequest<ApiResponse<ExerciseSet>>(
        `/api/sets/${setId}`,
        token,
        {
          method: "PATCH",
          body: JSON.stringify({
            weightKg: Number(editWeight),
            reps: Number(editReps),
            rir: editRir === "" ? null : Number(editRir),
            isWarmup: editWarmup,
          }),
        },
      );

      setEditingSetId(null);
      await loadSession();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update set");
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteSet(setId: string) {
    if (!confirm("Delete this set?")) return;

    try {
      setSaving(true);
      setError("");

      const token = await getAuthToken();

      await apiRequest<ApiResponse<ExerciseSet>>(
        `/api/sets/${setId}`,
        token,
        { method: "DELETE" },
      );

      await loadSession();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete set");
    } finally {
      setSaving(false);
    }
  }

  async function handleSaveNotes() {
    try {
      setSaving(true);
      setError("");

      const token = await getAuthToken();

      await apiRequest<ApiResponse<Session>>(
        `/api/sessions/${sessionId}`,
        token,
        {
          method: "PATCH",
          body: JSON.stringify({ notes: notes.trim() || null }),
        },
      );

      await loadSession();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save notes");
    } finally {
      setSaving(false);
    }
  }

  async function handleSaveDate() {
  if (!sessionDate) {
    setError("Please select a date.");
    return;
  }

  try {
    setSaving(true);
    setError("");

    const [year, month, day] = sessionDate.split("-").map(Number);

    // Local noon prevents the selected calendar day from shifting.
    const selectedDate = new Date(year, month - 1, day, 12);

    const token = await getAuthToken();

    await apiRequest<ApiResponse<Session>>(
      `/api/sessions/${sessionId}`,
      token,
      {
        method: "PATCH",
        body: JSON.stringify({
          performedAt: selectedDate.toISOString(),
        }),
      },
    );

    await loadSession();
  } catch (err) {
    setError(err instanceof Error ? err.message : "Failed to update date");
  } finally {
    setSaving(false);
  }
}

  async function handleFinishSession() {
    if (!confirm("Finish this workout? You won't be able to edit its sets afterwards.")) {
      return;
    }

    try {
      setSaving(true);
      setError("");

      const token = await getAuthToken();

      await apiRequest<ApiResponse<Session>>(
        `/api/sessions/${sessionId}/finish`,
        token,
        { method: "PATCH" },
      );

      router.replace(`/my-exercises/${exerciseId}`);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to finish workout");
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-64 items-center justify-center">
        <LoaderCircle className="size-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!session) {
    return (
      <div className="mx-auto max-w-3xl py-16 text-center">
        <p className="text-sm text-destructive">
          {error || "Session not found."}
        </p>
        <Link
          href={`/my-exercises/${exerciseId}`}
          className="mt-4 inline-block text-sm text-primary hover:underline"
        >
          Back to exercise
        </Link>
      </div>
    );
  }

  const totalVolume = session.sets.reduce(
    (total, set) =>
      total + (set.isWarmup ? 0 : Number(set.weightKg) * set.reps),
    0,
  );

  const isCompleted = session.status === "COMPLETED";

  return (
    <section className="mx-auto max-w-5xl space-y-7">
      <Link
        href={`/my-exercises/${exerciseId}`}
        className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="size-4" />
        Back to exercise
      </Link>

      <div className="rounded-xl border border-border bg-card p-6 sm:p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Dumbbell className="size-4" />
              Workout session
            </div>

            <h1 className="mt-2 text-2xl font-bold tracking-tight">
              {session.exercise.name}
            </h1>

          <div className="mt-3 flex flex-wrap items-center gap-2">
  <input
    type="date"
    value={sessionDate}
    onChange={(e) => setSessionDate(e.target.value)}
    disabled={saving}
    className={inputClass + " max-w-44"}
  />

  <button
    type="button"
    onClick={handleSaveDate}
    disabled={saving || sessionDate === toLocalDateInput(session.performedAt)}
    className="h-10 rounded-lg border border-border px-3 text-sm font-medium transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50"
  >
    Save date
  </button>
</div>
          </div>

          <span
            className={`w-fit rounded-full px-3 py-1.5 text-xs font-medium ${
              isCompleted
                ? "bg-muted text-muted-foreground"
                : "bg-primary/10 text-primary"
            }`}
          >
            {isCompleted ? "Completed" : "In progress"}
          </span>
        </div>

        <div className="mt-7 grid grid-cols-2 gap-4 border-t border-border pt-6 sm:grid-cols-3">
          <div>
            <p className="text-xs text-muted-foreground">Total sets</p>
            <p className="mt-1 text-xl font-semibold tabular-nums">
              {session.sets.length}
            </p>
          </div>

          <div>
            <p className="text-xs text-muted-foreground">Working volume</p>
            <p className="mt-1 text-xl font-semibold tabular-nums">
              {totalVolume.toLocaleString()} kg
            </p>
          </div>

          <div className="col-span-2 sm:col-span-1">
            <p className="text-xs text-muted-foreground">Working sets</p>
            <p className="mt-1 text-xl font-semibold tabular-nums">
              {session.sets.filter((set) => !set.isWarmup).length}
            </p>
          </div>
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">
          {error}
        </div>
      )}

      <div className="space-y-4">
        <div>
          <h2 className="text-lg font-semibold">Exercise sets</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Record your weight, reps and effort for each set.
          </p>
        </div>

        {session.sets.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border px-5 py-10 text-center text-sm text-muted-foreground">
            No sets recorded yet. Add your first set below.
          </div>
        ) : (
          <div className="overflow-hidden rounded-xl border border-border bg-card">
            <div className="hidden grid-cols-[60px_1fr_1fr_1fr_100px] gap-3 border-b border-border bg-muted/40 px-5 py-3 text-xs font-medium text-muted-foreground sm:grid">
              <span>Set</span>
              <span>Weight (kg)</span>
              <span>Reps</span>
              <span>RIR</span>
              <span className="text-right">Actions</span>
            </div>

            <div className="divide-y divide-border">
              {session.sets.map((set) => {
                const isEditing = editingSetId === set.id;

                return (
                  <div key={set.id} className="px-5 py-4">
                    {isEditing ? (
                      <div className="grid grid-cols-2 gap-3 sm:grid-cols-[60px_1fr_1fr_1fr_auto] sm:items-center">
                        <span className="text-sm font-medium">
                          #{set.setNumber}
                        </span>

                        <input
                          className={inputClass}
                          type="number"
                          min="0"
                          step="0.25"
                          value={editWeight}
                          onChange={(e) => setEditWeight(e.target.value)}
                          aria-label="Weight in kilograms"
                        />

                        <input
                          className={inputClass}
                          type="number"
                          min="1"
                          value={editReps}
                          onChange={(e) => setEditReps(e.target.value)}
                          aria-label="Reps"
                        />

                        <input
                          className={inputClass}
                          type="number"
                          min="0"
                          max="10"
                          value={editRir}
                          onChange={(e) => setEditRir(e.target.value)}
                          placeholder="RIR"
                          aria-label="RIR"
                        />

                        <div className="col-span-2 flex items-center justify-end gap-2 sm:col-span-1">
                          <button
                            type="button"
                            onClick={() => handleUpdateSet(set.id)}
                            disabled={saving}
                            className="rounded-lg bg-primary p-2 text-primary-foreground disabled:opacity-50"
                            aria-label="Save set"
                          >
                            <Check className="size-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingSetId(null)}
                            className="rounded-lg border border-border p-2 hover:bg-muted"
                          >
                            Cancel
                          </button>
                        </div>

                        <label className="col-span-2 flex items-center gap-2 text-xs text-muted-foreground sm:col-span-5">
                          <input
                            type="checkbox"
                            checked={editWarmup}
                            onChange={(e) => setEditWarmup(e.target.checked)}
                          />
                          Warm-up set
                        </label>
                      </div>
                    ) : (
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex min-w-0 items-center gap-4">
                          <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted text-sm font-semibold">
                            {set.setNumber}
                          </span>

                          <div>
                            <p className="text-sm font-semibold tabular-nums">
                              {Number(set.weightKg)} kg × {set.reps}
                            </p>
                            <p className="mt-1 text-xs text-muted-foreground">
                              {set.isWarmup ? "Warm-up" : "Working set"}
                              {set.rir !== null ? ` · RIR ${set.rir}` : ""}
                            </p>
                          </div>
                        </div>

                        {!isCompleted && (
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => startEditing(set)}
                              className="rounded-lg border border-border px-3 py-2 text-xs font-medium transition-colors hover:bg-muted"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteSet(set.id)}
                              disabled={saving}
                              className="rounded-lg border border-border p-2 text-muted-foreground transition-colors hover:border-destructive/40 hover:text-destructive disabled:opacity-50"
                              aria-label="Delete set"
                            >
                              <Trash2 className="size-4" />
                            </button>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {!isCompleted && (
        <>
          <div className="rounded-xl border border-border bg-card p-5 sm:p-6">
            <h2 className="font-semibold">Add a set</h2>

            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
              <label className="space-y-2 text-xs font-medium text-muted-foreground">
                Weight (kg)
                <input
                  className={inputClass}
                  type="number"
                  min="0"
                  step="0.25"
                  placeholder="0"
                  value={weight}
                  onChange={(e) => setWeight(e.target.value)}
                />
              </label>

              <label className="space-y-2 text-xs font-medium text-muted-foreground">
                Reps
                <input
                  className={inputClass}
                  type="number"
                  min="1"
                  placeholder="0"
                  value={reps}
                  onChange={(e) => setReps(e.target.value)}
                />
              </label>

              <label className="col-span-2 space-y-2 text-xs font-medium text-muted-foreground sm:col-span-1">
                RIR (optional)
                <input
                  className={inputClass}
                  type="number"
                  min="0"
                  max="10"
                  placeholder="—"
                  value={rir}
                  onChange={(e) => setRir(e.target.value)}
                />
              </label>
            </div>

            <label className="mt-4 flex items-center gap-2 text-sm text-muted-foreground">
              <input
                type="checkbox"
                checked={isWarmup}
                onChange={(e) => setIsWarmup(e.target.checked)}
              />
              This is a warm-up set
            </label>

            <button
              type="button"
              onClick={handleAddSet}
              disabled={saving}
              className="mt-5 inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-50"
            >
              {saving ? (
                <LoaderCircle className="size-4 animate-spin" />
              ) : (
                <Plus className="size-4" />
              )}
              Add Set
            </button>
          </div>

          <div className="rounded-xl border border-border bg-card p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-semibold">Session notes</h2>
              <button
                type="button"
                onClick={handleSaveNotes}
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-xs font-medium hover:bg-muted disabled:opacity-50"
              >
                <Save className="size-3.5" />
                Save notes
              </button>
            </div>

            <textarea
              className="mt-4 min-h-24 w-full resize-y rounded-lg border border-border bg-background p-3 text-sm outline-none focus:border-primary"
              placeholder="How did this workout feel?"
              maxLength={1000}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>

          <div className="flex justify-end border-t border-border pt-6">
            <button
              type="button"
              onClick={handleFinishSession}
              disabled={saving}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-50"
            >
              {saving ? (
                <LoaderCircle className="size-4 animate-spin" />
              ) : (
                <Check className="size-4" />
              )}
              Finish Workout
            </button>
          </div>
        </>
      )}

      {isCompleted && (
        <div className="rounded-xl border border-border bg-muted/30 p-5 text-center">
          <Check className="mx-auto size-6 text-primary" />
          <p className="mt-2 font-semibold">Workout completed</p>
          <p className="mt-1 text-sm text-muted-foreground">
            This session is now saved in your workout history.
          </p>
        </div>
      )}
    </section>
  );
}
