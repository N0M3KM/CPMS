export const progressKey = {
  NOT_SUBMITTED: 'notSubmitted',
  SUBMITTED: 'submitted',
  REVIEWED: 'reviewed',
  OVERDUE: 'overdue',
  CLOSED: 'closed',
} as const;

export function emptyProgressCounts() {
  return { notSubmitted: 0, submitted: 0, reviewed: 0, overdue: 0, closed: 0 };
}
