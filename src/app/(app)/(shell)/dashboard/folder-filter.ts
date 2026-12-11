// folder-filter.ts
import type { FolderNode } from "@/lib/folders/tree";

export type FolderFilter =
  | { kind: "none" }
  | { kind: "unfiled" }
  | { kind: "folder"; node: FolderNode };

// An unknown or foreign folder id quietly becomes "no filter"
export function resolveFolderFilter(value: string, flat: FolderNode[]): FolderFilter {
  if (value === "unfiled") return { kind: "unfiled" };
  const node = flat.find((f) => f.id === value);
  return node ? { kind: "folder", node } : { kind: "none" };
}

export function folderFilterKey(f: FolderFilter) {
  return f.kind === "folder" ? f.node.id : f.kind === "unfiled" ? "unfiled" : "";
}