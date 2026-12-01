import { publicWebsite } from "@/lib/public-directory";

export function readContentSubmissionFields(data: Record<string, unknown>) {
  const title = typeof data.title === "string" ? data.title.trim() : "";
  const author = typeof data.author === "string" ? data.author.trim() : "";
  const email = typeof data.email === "string" ? data.email.trim() : "";
  const description = typeof data.description === "string" ? data.description.trim() : "";
  if (!title || !author || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !description.replace(/<[^>]*>/g, "").trim()) {
    return null;
  }
  return { title, author, email, description, image: typeof data.image === "string" ? publicWebsite(data.image) ?? null : null };
}
