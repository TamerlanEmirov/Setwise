import "dotenv/config";
import { PrismaClient } from "../src/generated/prisma/client";

const prisma = new PrismaClient();

const muscleGroups = [
  { name: "Chest", slug: "chest" },
  { name: "Back", slug: "back" },
  { name: "Biceps", slug: "biceps" },
  { name: "Triceps", slug: "triceps" },
  { name: "Shoulders", slug: "shoulders" },
  { name: "Quadriceps", slug: "quadriceps" },
  { name: "Hamstrings", slug: "hamstrings" },
  { name: "Glutes", slug: "glutes" },
  { name: "Calves", slug: "calves" },
  { name: "Abs", slug: "abs" },
];

const exercises = [
  // CHEST
  {
    name: "Bench Press",
    description: "Barbell chest press performed on a flat bench.",
    equipment: "BARBELL",
    loadMode: "TOTAL",
    videoUrl: "http://www.youtube.com/watch?v=hWbUlkb5Ms4",
    muscles: [
      { slug: "chest", role: "PRIMARY" },
      { slug: "triceps", role: "SECONDARY" },
      { slug: "shoulders", role: "SECONDARY" },
    ],
  },
  {
    name: "Incline Dumbbell Press",
    description: "Incline pressing movement using dumbbells.",
    equipment: "DUMBBELL",
    loadMode: "PER_HAND",
    videoUrl: "http://www.youtube.com/watch?v=8fXfwG4ftaQ",
    muscles: [
      { slug: "chest", role: "PRIMARY" },
      { slug: "shoulders", role: "SECONDARY" },
      { slug: "triceps", role: "SECONDARY" },
    ],
  },
  {
    name: "Dumbbell Bench Press",
    description: "Flat bench chest press performed with dumbbells.",
    equipment: "DUMBBELL",
    loadMode: "PER_HAND",
    videoUrl: "http://www.youtube.com/watch?v=1V3vpcaxRYQ",
    muscles: [
      { slug: "chest", role: "PRIMARY" },
      { slug: "triceps", role: "SECONDARY" },
      { slug: "shoulders", role: "SECONDARY" },
    ],
  },
  {
    name: "Cable Fly",
    description: "Cable isolation exercise focusing on the chest.",
    equipment: "CABLE",
    loadMode: "TOTAL",
    videoUrl: "http://www.youtube.com/watch?v=I-Ue34qLxc4",
    muscles: [
      { slug: "chest", role: "PRIMARY" },
      { slug: "shoulders", role: "SECONDARY" },
    ],
  },
  {
    name: "Pec Deck",
    description: "Machine-based chest fly exercise.",
    equipment: "MACHINE",
    loadMode: "TOTAL",
    videoUrl: "http://www.youtube.com/watch?v=a9vQ_hwIksU",
    muscles: [
      { slug: "chest", role: "PRIMARY" },
    ],
  },

  // BACK
  {
    name: "Pull Up",
    description: "Bodyweight vertical pulling movement.",
    equipment: "BODYWEIGHT",
    loadMode: "EXTERNAL",
    videoUrl: "http://www.youtube.com/watch?v=ym1V5H35IpA",
    muscles: [
      { slug: "back", role: "PRIMARY" },
      { slug: "biceps", role: "SECONDARY" },
    ],
  },
  {
    name: "Lat Pulldown",
    description: "Cable-based vertical pulling exercise.",
    equipment: "CABLE",
    loadMode: "TOTAL",
    videoUrl: "http://www.youtube.com/watch?v=bNmvKpJSWKM",
    muscles: [
      { slug: "back", role: "PRIMARY" },
      { slug: "biceps", role: "SECONDARY" },
    ],
  },
  {
    name: "Barbell Row",
    description: "Bent-over barbell rowing movement.",
    equipment: "BARBELL",
    loadMode: "TOTAL",
    videoUrl: "http://www.youtube.com/watch?v=phVtqawIgbk",
    muscles: [
      { slug: "back", role: "PRIMARY" },
      { slug: "biceps", role: "SECONDARY" },
    ],
  },
  {
    name: "Seated Cable Row",
    description: "Horizontal pulling exercise performed on a cable machine.",
    equipment: "CABLE",
    loadMode: "TOTAL",
    videoUrl: "http://www.youtube.com/watch?v=qD1WZ5pSuvk",
    muscles: [
      { slug: "back", role: "PRIMARY" },
      { slug: "biceps", role: "SECONDARY" },
    ],
  },
  {
    name: "Chest Supported Dumbbell Row",
    description: "Dumbbell rowing movement performed with chest support.",
    equipment: "DUMBBELL",
    loadMode: "PER_HAND",
    videoUrl: "http://www.youtube.com/watch?v=2ByilQ4NaAs",
    muscles: [
      { slug: "back", role: "PRIMARY" },
      { slug: "biceps", role: "SECONDARY" },
    ],
  },

  // SHOULDERS
  {
    name: "Lateral Raise",
    description: "Dumbbell lateral raise for shoulder development.",
    equipment: "DUMBBELL",
    loadMode: "PER_HAND",
    videoUrl: "http://www.youtube.com/watch?v=Kl3LEzQ5Zqs",
    muscles: [
      { slug: "shoulders", role: "PRIMARY" },
    ],
  },
  {
    name: "Overhead Press",
    description: "Vertical pressing movement performed with a barbell.",
    equipment: "BARBELL",
    loadMode: "TOTAL",
    videoUrl: "http://www.youtube.com/watch?v=4LBVP2Oe7fg",
    muscles: [
      { slug: "shoulders", role: "PRIMARY" },
      { slug: "triceps", role: "SECONDARY" },
    ],
  },
  {
    name: "Reverse Pec Deck",
    description: "Machine-based rear deltoid fly exercise.",
    equipment: "MACHINE",
    loadMode: "TOTAL",
    videoUrl: "http://www.youtube.com/watch?v=7tgx6QHB0-A",
    muscles: [
      { slug: "shoulders", role: "PRIMARY" },
    ],
  },
  {
    name: "Front Raise",
    description: "Dumbbell shoulder isolation exercise targeting the front deltoids.",
    equipment: "DUMBBELL",
    loadMode: "PER_HAND",
    videoUrl: "http://www.youtube.com/watch?v=-t7fuZ0KhDA",
    muscles: [
      { slug: "shoulders", role: "PRIMARY" },
    ],
  },

  // BICEPS
  {
    name: "Dumbbell Curl",
    description: "Biceps curl performed with dumbbells.",
    equipment: "DUMBBELL",
    loadMode: "PER_HAND",
    videoUrl: "http://www.youtube.com/watch?v=MKWBV29S6c0",
    muscles: [
      { slug: "biceps", role: "PRIMARY" },
    ],
  },
  {
    name: "Barbell Curl",
    description: "Standing biceps curl performed with a barbell.",
    equipment: "BARBELL",
    loadMode: "TOTAL",
    videoUrl: "http://www.youtube.com/watch?v=54x2WF1_Suc",
    muscles: [
      { slug: "biceps", role: "PRIMARY" },
    ],
  },
  {
    name: "Hammer Curl",
    description: "Neutral-grip dumbbell curl targeting the biceps and brachialis.",
    equipment: "DUMBBELL",
    loadMode: "PER_HAND",
    videoUrl: "http://www.youtube.com/watch?v=lmIo_gVE8T4",
    muscles: [
      { slug: "biceps", role: "PRIMARY" },
    ],
  },
  {
    name: "Preacher Curl",
    description: "Biceps isolation exercise performed on a preacher bench.",
    equipment: "BARBELL",
    loadMode: "TOTAL",
    videoUrl: "http://www.youtube.com/watch?v=7ixqAPO6JvU",
    muscles: [
      { slug: "biceps", role: "PRIMARY" },
    ],
  },

  // TRICEPS
  {
    name: "Triceps Pushdown",
    description: "Cable exercise targeting the triceps.",
    equipment: "CABLE",
    loadMode: "TOTAL",
    videoUrl: "http://www.youtube.com/watch?v=1FjkhpZsaxc",
    muscles: [
      { slug: "triceps", role: "PRIMARY" },
    ],
  },
  {
    name: "Overhead Cable Extension",
    description: "Cable triceps extension performed overhead.",
    equipment: "CABLE",
    loadMode: "TOTAL",
    videoUrl: "http://www.youtube.com/watch?v=9Ark9S11uXw",
    muscles: [
      { slug: "triceps", role: "PRIMARY" },
    ],
  },
  {
    name: "Skull Crusher",
    description: "Lying triceps extension performed with a barbell.",
    equipment: "BARBELL",
    loadMode: "TOTAL",
    videoUrl: "http://www.youtube.com/watch?v=K3mFeNz4e3w",
    muscles: [
      { slug: "triceps", role: "PRIMARY" },
    ],
  },
  {
    name: "Close Grip Bench Press",
    description: "Barbell bench press using a narrower grip to emphasize the triceps.",
    equipment: "BARBELL",
    loadMode: "TOTAL",
    videoUrl: "http://www.youtube.com/watch?v=xXd7sddHGa0",
    muscles: [
      { slug: "triceps", role: "PRIMARY" },
      { slug: "chest", role: "SECONDARY" },
      { slug: "shoulders", role: "SECONDARY" },
    ],
  },

  // QUADRICEPS
  {
    name: "Squat",
    description: "Barbell squat targeting the lower body.",
    equipment: "BARBELL",
    loadMode: "TOTAL",
    videoUrl: "http://www.youtube.com/watch?v=dW3zj79xfrc",
    muscles: [
      { slug: "quadriceps", role: "PRIMARY" },
      { slug: "glutes", role: "SECONDARY" },
      { slug: "hamstrings", role: "SECONDARY" },
    ],
  },
  {
    name: "Leg Extension",
    description: "Machine-based quadriceps isolation exercise.",
    equipment: "MACHINE",
    loadMode: "TOTAL",
    videoUrl: "http://www.youtube.com/watch?v=uM86QE59Tgc",
    muscles: [
      { slug: "quadriceps", role: "PRIMARY" },
    ],
  },
  {
    name: "Leg Press",
    description: "Machine-based compound exercise targeting the quadriceps and glutes.",
    equipment: "MACHINE",
    loadMode: "TOTAL",
    videoUrl: "http://www.youtube.com/watch?v=EotSw18oR9w",
    muscles: [
      { slug: "quadriceps", role: "PRIMARY" },
      { slug: "glutes", role: "SECONDARY" },
    ],
  },
  {
    name: "Bulgarian Split Squat",
    description: "Single-leg squat variation performed with the rear foot elevated.",
    equipment: "DUMBBELL",
    loadMode: "PER_HAND",
    videoUrl: "http://www.youtube.com/watch?v=or1frhkjBDc",
    muscles: [
      { slug: "quadriceps", role: "PRIMARY" },
      { slug: "glutes", role: "SECONDARY" },
    ],
  },

  // HAMSTRINGS
  {
    name: "Deadlift",
    description: "Conventional barbell deadlift.",
    equipment: "BARBELL",
    loadMode: "TOTAL",
    videoUrl: "http://www.youtube.com/watch?v=ZaTM37cfiDs",
    muscles: [
      { slug: "hamstrings", role: "PRIMARY" },
      { slug: "glutes", role: "PRIMARY" },
      { slug: "back", role: "SECONDARY" },
    ],
  },
  {
    name: "Leg Curl",
    description: "Machine-based hamstring isolation exercise.",
    equipment: "MACHINE",
    loadMode: "TOTAL",
    videoUrl: "http://www.youtube.com/watch?v=_lgE0gPvbik",
    muscles: [
      { slug: "hamstrings", role: "PRIMARY" },
    ],
  },
  {
    name: "Romanian Deadlift",
    description: "Hip hinge movement emphasizing the hamstrings and glutes.",
    equipment: "BARBELL",
    loadMode: "TOTAL",
    videoUrl: "http://www.youtube.com/watch?v=5rIqP63yWFg",
    muscles: [
      { slug: "hamstrings", role: "PRIMARY" },
      { slug: "glutes", role: "SECONDARY" },
      { slug: "back", role: "SECONDARY" },
    ],
  },

  // GLUTES
  {
    name: "Hip Thrust",
    description: "Hip extension exercise primarily targeting the glutes.",
    equipment: "BARBELL",
    loadMode: "TOTAL",
    videoUrl: "http://www.youtube.com/watch?v=W86oVlnLqY4",
    muscles: [
      { slug: "glutes", role: "PRIMARY" },
      { slug: "hamstrings", role: "SECONDARY" },
    ],
  },
  {
    name: "Glute Bridge",
    description: "Floor-based hip extension exercise targeting the glutes.",
    equipment: "BODYWEIGHT",
    loadMode: "EXTERNAL",
    videoUrl: "http://www.youtube.com/watch?v=LORVjN2bg5o",
    muscles: [
      { slug: "glutes", role: "PRIMARY" },
    ],
  },
  {
    name: "Cable Kickback",
    description: "Cable isolation exercise targeting the glutes.",
    equipment: "CABLE",
    loadMode: "TOTAL",
    videoUrl: "http://www.youtube.com/watch?v=n-cgsNePyFo",
    muscles: [
      { slug: "glutes", role: "PRIMARY" },
    ],
  },

  // CALVES
  {
    name: "Standing Calf Raise",
    description: "Standing calf exercise targeting the gastrocnemius.",
    equipment: "MACHINE",
    loadMode: "TOTAL",
    videoUrl: "http://www.youtube.com/watch?v=_OewEscCsbo",
    muscles: [
      { slug: "calves", role: "PRIMARY" },
    ],
  },
  {
    name: "Seated Calf Raise",
    description: "Seated calf exercise emphasizing the soleus muscle.",
    equipment: "MACHINE",
    loadMode: "TOTAL",
    videoUrl: "http://www.youtube.com/watch?v=FsqE-g1C5fk",
    muscles: [
      { slug: "calves", role: "PRIMARY" },
    ],
  },
  {
    name: "Leg Press Calf Raise",
    description: "Calf raise performed using a leg press machine.",
    equipment: "MACHINE",
    loadMode: "TOTAL",
    videoUrl: "http://www.youtube.com/watch?v=-pktcXXJo7A",
    muscles: [
      { slug: "calves", role: "PRIMARY" },
    ],
  },

  // ABS
  {
    name: "Cable Crunch",
    description: "Weighted abdominal crunch performed using a cable machine.",
    equipment: "CABLE",
    loadMode: "TOTAL",
    videoUrl: "http://www.youtube.com/watch?v=dkGwcfo9zto",
    muscles: [
      { slug: "abs", role: "PRIMARY" },
    ],
  },
  {
    name: "Hanging Leg Raise",
    description: "Hanging abdominal exercise involving controlled leg raises.",
    equipment: "BODYWEIGHT",
    loadMode: "EXTERNAL",
    videoUrl: "http://www.youtube.com/watch?v=2n4UqRIJyk4",
    muscles: [
      { slug: "abs", role: "PRIMARY" },
    ],
  },
  {
    name: "Plank",
    description: "Isometric core exercise performed by holding a straight body position.",
    equipment: "BODYWEIGHT",
    loadMode: "EXTERNAL",
    videoUrl: "http://www.youtube.com/watch?v=xe2MXatLTUw",
    muscles: [
      { slug: "abs", role: "PRIMARY" },
    ],
  },
  {
    name: "Reverse Crunch",
    description: "Bodyweight abdominal exercise focusing on controlled pelvic movement.",
    equipment: "BODYWEIGHT",
    loadMode: "EXTERNAL",
    videoUrl: "http://www.youtube.com/watch?v=eX9vjAsdWvY",
    muscles: [
      { slug: "abs", role: "PRIMARY" },
    ],
  },
  {
    name: "Ab Wheel Rollout",
    description: "Core stability exercise performed with an ab wheel.",
    equipment: "OTHER",
    loadMode: "EXTERNAL",
    videoUrl: "http://www.youtube.com/watch?v=MinlHnG7j4k",
    muscles: [
      { slug: "abs", role: "PRIMARY" },
    ],
  },
] as const;

async function main() {
  console.log("Starting database seeding...");

  // 1. Create or update muscle groups
  for (const muscle of muscleGroups) {
    await prisma.muscleGroup.upsert({
      where: { slug: muscle.slug },
      update: { name: muscle.name },
      create: muscle,
    });
  }

  console.log("Muscle groups seeded successfully!");

  // Load muscle groups once instead of querying for each relation
  const allMuscleGroups = await prisma.muscleGroup.findMany();

  const muscleGroupMap = new Map(
    allMuscleGroups.map((muscle) => [muscle.slug, muscle.id]),
  );

  // 2. Create or update exercises
  for (const exerciseData of exercises) {
    const existingExercise = await prisma.exercise.findFirst({
      where: {
        name: exerciseData.name,
        createdById: null,
      },
    });

    const exercise = existingExercise
      ? await prisma.exercise.update({
          where: { id: existingExercise.id },
          data: {
            description: exerciseData.description,
            equipment: exerciseData.equipment,
            loadMode: exerciseData.loadMode,
            videoUrl: exerciseData.videoUrl,
            isArchived: false,
          },
        })
      : await prisma.exercise.create({
          data: {
            name: exerciseData.name,
            description: exerciseData.description,
            equipment: exerciseData.equipment,
            loadMode: exerciseData.loadMode,
            videoUrl: exerciseData.videoUrl,
            isArchived: false,
          },
        });

    // 3. Validate and collect muscle relations
    const relations = exerciseData.muscles.map((muscle) => {
      const muscleGroupId = muscleGroupMap.get(muscle.slug);

      if (!muscleGroupId) {
        throw new Error(`Muscle group not found: ${muscle.slug}`);
      }

      return {
        exerciseId: exercise.id,
        muscleGroupId,
        role: muscle.role,
      };
    });

    // 4. Remove outdated muscle relations
    const currentMuscleGroupIds = relations.map(
      (relation) => relation.muscleGroupId,
    );

    await prisma.exerciseMuscle.deleteMany({
      where: {
        exerciseId: exercise.id,
        muscleGroupId: {
          notIn: currentMuscleGroupIds,
        },
      },
    });

    // 5. Create or update muscle relations
    for (const relation of relations) {
      await prisma.exerciseMuscle.upsert({
        where: {
          exerciseId_muscleGroupId: {
            exerciseId: relation.exerciseId,
            muscleGroupId: relation.muscleGroupId,
          },
        },
        update: {
          role: relation.role,
        },
        create: relation,
      });
    }

    console.log(`Exercise seeded: ${exercise.name}`);
  }

  console.log(`Successfully seeded ${exercises.length} exercises!`);
}

main()
  .catch((error) => {
    console.error("Seeding failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });