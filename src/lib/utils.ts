export function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

const TODO_PREFIX = "TODO:";

/** True for content that still waits for Nikolaos's own information. */
export function isTodo(value: string | undefined | null): boolean {
  return !value || value.trim().startsWith(TODO_PREFIX) || value.trim() === "TODO";
}

export function stripTodo(value: string): string {
  return value.replace(TODO_PREFIX, "").trim();
}
