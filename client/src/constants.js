export const statusLabels = {
  unassigned: "Unassigned",
  pending: "Pending",
  in_progress: "In Progress",
  on_hold: "On Hold",
  resolved: "Resolved",
};

export const statusOptions = Object.keys(statusLabels);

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

export function getErrorMessage(error) {
  return error.response?.data?.message || "Something went wrong. Please try again.";
}
