export const statusLabels = {
  unassigned: "Unassigned",
  pending: "Pending",
  in_progress: "In Progress",
  on_hold: "On Hold",
  resolved: "Resolved",
};

export const statusOptions = Object.keys(statusLabels);

export const priorityLabels = {
  low: "Low",
  medium: "Medium",
  high: "High",
};

export const priorityOptions = Object.keys(priorityLabels);

export const nextStatusOptions = {
  pending: ["in_progress"],
  in_progress: ["on_hold", "resolved"],
  on_hold: ["in_progress", "resolved"],
  resolved: [],
};

export const roleHome = {
  user: "/user",
  admin: "/admin",
  engineer: "/engineer",
};

export function formatDate(date) {
  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(date));
}

export function formatRelativeDate(date) {
  const difference = Date.now() - new Date(date).getTime();
  const minutes = Math.floor(difference / 60000);

  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes} min ago`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hr${hours === 1 ? "" : "s"} ago`;

  const days = Math.floor(hours / 24);
  if (days < 7) return `${days} day${days === 1 ? "" : "s"} ago`;

  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(date));
}

export function getErrorMessage(error) {
  return error.response?.data?.message || "Something went wrong. Please try again.";
}
