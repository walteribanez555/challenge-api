-- AlterTable
ALTER TABLE "Job" ADD COLUMN     "options" JSONB,
ALTER COLUMN "webhook" DROP NOT NULL;
