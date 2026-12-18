export const SECTIONS = [
  { id: "overview", label: "overview", key: "1" },
  { id: "recent", label: "recent", key: "2" },
  { id: "charts", label: "charts", key: "3" },
  { id: "taste", label: "taste", key: "4" },
  { id: "streaks", label: "streaks", key: "5" },
  { id: "insights", label: "insights", key: "6" },
  { id: "discover", label: "discover", key: "7" },
  { id: "wrapped", label: "wrapped", key: "8" },
] as const;

export type SectionId = (typeof SECTIONS)[number]["id"];

export function sectionPath(username: string, id: string): string {
  return id === "overview" ? `/user/${username}` : `/user/${username}/${id}`;
}
