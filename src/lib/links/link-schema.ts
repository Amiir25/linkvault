import { z } from "zod";
import { isHttpUrl } from "./normalize-url";

export const URL_ERROR = "Enter a valid link starting with http:// or https://";

export const linkSchema = z.object({
  url: z.string().trim().max(2048, "That link is too long").refine(isHttpUrl, URL_ERROR),
  title: z.string().trim().min(1, "Enter a title").max(200, "Title is too long"),
  notes: z.string().trim().max(2000, "Notes are too long"),
});

export type LinkFormValues = {
  url: string;
  title: string;
  notes: string;
  isFavorite: boolean;
  folderId: string;
  tags: string[];
};

export type LinkFormState = {
  error?: string;
  fieldErrors?: Partial<Record<"url" | "title" | "notes" | "folderId" | "tags", string>>;
  values?: LinkFormValues;
};

export function toFieldErrors(error: z.ZodError) {
  const out: NonNullable<LinkFormState["fieldErrors"]> = {};
  for (const issue of error.issues) {
    const key = issue.path[0];
    if ((key === "url" || key === "title" || key === "notes") && !out[key]) {
      out[key] = issue.message;
    }
  }
  return out;
}