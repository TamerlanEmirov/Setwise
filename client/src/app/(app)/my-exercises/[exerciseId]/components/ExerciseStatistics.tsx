
"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@clerk/nextjs";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { apiRequest } from "@/src/lib/api";

type Metric = "e1rm" | "volume" | "weight" | "reps";
type DateRange = "1m" | "3m" | "6m" | "1y" | "all";

type StatisticsResponse = {
  status: "success";
  data: {
    exercise: {
      id: string;
      name: string;
    };
    summary: {
      totalSessions: number;
      totalWorkingSets: number;
      totalVolume: number;
      bestValue: number;
    };
    chartData: {
      sessionId: string;
      date: string;
      value: number;
      setCount: number;
    }[];
  };
};

type ExerciseStatisticsProps = {
  exerciseId: string;
};

const metrics: { value: Metric; label: string }[] = [
  { value: "e1rm", label: "Estimated 1RM" },
  { value: "volume", label: "Volume" },
  { value: "weight", label: "Weight" },
  { value: "reps", label: "Reps" },
];

const ranges: { value: DateRange; label: string }[] = [
  { value: "1m", label: "1 Month" },
  { value: "3m", label: "3 Months" },
  { value: "6m", label: "6 Months" },
  { value: "1y", label: "1 Year" },
  { value: "all", label: "All Time" },
];

export default function ExerciseStatistics({
  exerciseId,
}: ExerciseStatisticsProps) {
  const { getToken } = useAuth();

  const [metric, setMetric] = useState<Metric>("e1rm");
  const [range, setRange] = useState<DateRange>("6m");
  const [setNumber, setSetNumber] = useState("all");

  const [statistics, setStatistics] =
    useState<StatisticsResponse["data"] | null>(null);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function fetchStatistics() {
      try {
        setIsLoading(true);
        setError("");

        const token = await getToken();

        if (!token) {
          throw new Error("Authentication required");
        }

        const params = new URLSearchParams({
          metric,
          range,
          setNumber: metric === "volume" ? "all" : setNumber,
        });

        const response = await apiRequest<StatisticsResponse>(
          `/api/exercises/${exerciseId}/statistics?${params.toString()}`,
          token,
        );

        if (!cancelled) {
          setStatistics(response.data);
        }
      } catch (error) {
        if (!cancelled) {
          setError(
            error instanceof Error
              ? error.message
              : "Failed to load statistics",
          );
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    fetchStatistics();

    return () => {
      cancelled = true;
    };
  }, [exerciseId, metric, range, setNumber, getToken]);

  const metricLabel =
    metrics.find((item) => item.value === metric)?.label ?? "Statistics";

  const unit =
    metric === "e1rm" || metric === "weight"
      ? "kg"
      : metric === "volume"
        ? "kg"
        : "reps";

  function formatValue(value: number) {
    return `${Number(value.toFixed(2))} ${unit}`;
  }

  return (
    <section className="space-y-5">
      <div>
        <h2 className="text-lg font-semibold tracking-tight">
          Progress & Statistics
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Track your performance and monitor your progress over time.
        </p>
      </div>

      <div className="rounded-xl border border-border bg-card p-5 sm:p-6">
        {/* Filters */}
        <div className="flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-end">
          <div className="flex-1 space-y-2">
            <label className="text-xs font-medium text-muted-foreground">
              Metric
            </label>

            <select
              value={metric}
              onChange={(event) => setMetric(event.target.value as Metric)}
              className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm outline-none focus:border-primary"
            >
              {metrics.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex-1 space-y-2">
            <label className="text-xs font-medium text-muted-foreground">
              Date Range
            </label>

            <select
              value={range}
              onChange={(event) =>
                setRange(event.target.value as DateRange)
              }
              className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm outline-none focus:border-primary"
            >
              {ranges.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex-1 space-y-2">
            <label className="text-xs font-medium text-muted-foreground">
              Set Number
            </label>

            <select
              value={metric === "volume" ? "all" : setNumber}
              onChange={(event) => setSetNumber(event.target.value)}
              disabled={metric === "volume"}
              className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm outline-none focus:border-primary disabled:cursor-not-allowed disabled:opacity-50"
            >
              <option value="all">All Sets</option>
              {Array.from({ length: 10 }, (_, index) => (
                <option key={index + 1} value={index + 1}>
                  Set {index + 1}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Summary */}
        {isLoading ? (
          <div className="flex h-72 items-center justify-center text-sm text-muted-foreground">
            Loading statistics...
          </div>
        ) : error ? (
          <div className="py-16 text-center text-sm text-destructive">
            {error}
          </div>
        ) : !statistics || statistics.chartData.length === 0 ? (
          <div className="py-16 text-center">
            <p className="font-medium">No statistics available</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Complete a workout session to see your progress here.
            </p>
          </div>
        ) : (
          <>
            <div className="mt-7 grid grid-cols-2 gap-3 lg:grid-cols-4">
              <SummaryCard
                label="Total Sessions"
                value={statistics.summary.totalSessions.toString()}
              />
              <SummaryCard
                label="Working Sets"
                value={statistics.summary.totalWorkingSets.toString()}
              />
              <SummaryCard
                label="Total Volume"
                value={`${statistics.summary.totalVolume.toLocaleString()} kg`}
              />
              <SummaryCard
                label={`Best ${metricLabel}`}
                value={formatValue(statistics.summary.bestValue)}
              />
            </div>

            {/* Chart */}
            <div className="mt-8">
              <div className="mb-5">
                <h3 className="font-semibold">{metricLabel} Progress</h3>
                <p className="mt-1 text-xs text-muted-foreground">
                  Each point represents one completed workout session.
                </p>
              </div>

              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart
                    data={statistics.chartData}
                    margin={{
                      top: 10,
                      right: 12,
                      left: 8,
                      bottom: 5,
                    }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      vertical={false}
                      stroke="var(--border)"
                    />

                    <XAxis
                      dataKey="date"
                      tickFormatter={(value) =>
                        new Date(value).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                        })
                      }
                      tick={{ fontSize: 11 }}
                      tickLine={false}
                      axisLine={false}
                      minTickGap={25}
                    />

                    <YAxis
                      tick={{ fontSize: 11 }}
                      tickLine={false}
                      axisLine={false}
                      width={55}
                    />

                    <Tooltip
                      labelFormatter={(value) =>
                        new Date(String(value)).toLocaleDateString("en-US", {
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                        })
                      }
                      formatter={(value) => [
                        formatValue(Number(value)),
                        metricLabel,
                      ]}
                      contentStyle={{
                        borderRadius: "10px",
                        border: "1px solid var(--border)",
                        backgroundColor: "var(--card)",
                        fontSize: "12px",
                      }}
                    />

                    <Line
                      type="monotone"
                      dataKey="value"
                      stroke="var(--primary)"
                      strokeWidth={2.5}
                      dot={{
                        r: 4,
                        fill: "var(--primary)",
                        strokeWidth: 0,
                      }}
                      activeDot={{ r: 6 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </>
        )}
      </div>
    </section>
  );
}

function SummaryCard({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-lg bg-muted/50 p-4">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-2 text-xl font-semibold tracking-tight">
        {value}
      </p>
    </div>
  );
}
