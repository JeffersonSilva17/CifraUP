-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "generation_job_status" AS ENUM ('pending', 'processing', 'completed', 'completed_with_review', 'failed');

-- CreateTable
CREATE TABLE "song_references" (
    "id" UUID NOT NULL,
    "source_url" TEXT NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "song_references_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "generation_jobs" (
    "id" UUID NOT NULL,
    "song_reference_id" UUID NOT NULL,
    "status" "generation_job_status" NOT NULL DEFAULT 'pending',
    "failure_reason" TEXT,
    "completed_at" TIMESTAMPTZ(3),
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "generation_jobs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "generation_results" (
    "id" UUID NOT NULL,
    "generation_job_id" UUID NOT NULL,
    "content" TEXT NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "generation_results_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "uq_song_references_source_url" ON "song_references"("source_url");

-- CreateIndex
CREATE INDEX "idx_generation_jobs_song_reference_id" ON "generation_jobs"("song_reference_id");

-- CreateIndex
CREATE INDEX "idx_generation_jobs_status" ON "generation_jobs"("status");

-- CreateIndex
CREATE UNIQUE INDEX "uq_generation_results_generation_job_id" ON "generation_results"("generation_job_id");

-- AddForeignKey
ALTER TABLE "generation_jobs" ADD CONSTRAINT "generation_jobs_song_reference_id_fkey" FOREIGN KEY ("song_reference_id") REFERENCES "song_references"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "generation_results" ADD CONSTRAINT "generation_results_generation_job_id_fkey" FOREIGN KEY ("generation_job_id") REFERENCES "generation_jobs"("id") ON DELETE CASCADE ON UPDATE CASCADE;