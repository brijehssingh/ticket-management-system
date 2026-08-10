// These are the status changes an engineer is allowed to make.
// A resolved ticket is final, so its list is empty.
export const allowedStatusChanges = {
  pending: ["in_progress"],
  in_progress: ["on_hold", "resolved"],
  on_hold: ["in_progress", "resolved"],
  resolved: [],
};

export function canChangeStatus(currentStatus, newStatus) {
  const allowedNextStatuses = allowedStatusChanges[currentStatus] || [];
  return allowedNextStatuses.includes(newStatus);
}
