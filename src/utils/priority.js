export const VALID_PRIORITIES = ["Low", "Medium", "High"];
export const DEFAULT_PRIORITY = "Medium";

export function normalizePriority(value) {
  return VALID_PRIORITIES.includes(value) ? value : DEFAULT_PRIORITY;
}
