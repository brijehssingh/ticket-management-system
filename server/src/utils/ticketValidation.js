export const ticketPriorities = ["low", "medium", "high"];

export function isValidPriority(priority) {
  return ticketPriorities.includes(priority);
}
