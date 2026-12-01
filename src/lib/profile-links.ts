export type ProfileSubmissionSection = "donations" | "requests" | "banks" | "events" | "news" | "blogs";

export function finishProfileSubmission(section: ProfileSubmissionSection, replace: (url: string) => void): void {
  if (section === "requests" || section === "donations" || new URLSearchParams(window.location.search).get("from") === "profile") {
    replace("/profile#" + section);
  } else {
    window.location.reload();
  }
}
