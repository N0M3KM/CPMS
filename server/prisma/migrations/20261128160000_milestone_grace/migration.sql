ALTER TABLE "Milestone"
  ADD COLUMN "gracePeriodMinutes" INTEGER NOT NULL DEFAULT 0,
  ADD CONSTRAINT "Milestone_gracePeriodMinutes_check"
    CHECK ("gracePeriodMinutes" IN (0, 15, 30, 60));
