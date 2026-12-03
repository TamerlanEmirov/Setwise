-- CreateEnum
CREATE TYPE "SessionStatus" AS ENUM ('IN_PROGRESS', 'COMPLETED');

-- AlterTable
ALTER TABLE "ExerciseSession" ADD COLUMN     "status" "SessionStatus" NOT NULL DEFAULT 'IN_PROGRESS';
