export function submissionClosesAt({ dueAt, gracePeriodMinutes }: { dueAt: Date; gracePeriodMinutes: number }): Date {
  return new Date(dueAt.getTime() + gracePeriodMinutes * 60_000);
}

export function isPastDue(cutoff: Date, now: Date): boolean {
  return cutoff.getTime() < now.getTime();
}
