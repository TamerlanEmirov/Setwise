
export type MuscleRole = "PRIMARY" | "SECONDARY";

export type MuscleGroup = {
  id: string;
  name: string;
  slug: string;
};

export type ExerciseMuscle = {
  id: string;
  role: MuscleRole;
  muscleGroup: MuscleGroup;
};

export type Exercise = {
  id: string;
  name: string;
  description: string | null;
  equipment: string;
  loadMode: string;
  videoUrl: string | null;
  isArchived: boolean;
  muscles: ExerciseMuscle[];
};

export type ExercisesResponse = {
  status: "success";
  data: Exercise[];
};
