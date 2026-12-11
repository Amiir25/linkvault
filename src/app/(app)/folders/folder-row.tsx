// folder-row.tsx
import Link from "next/link";
import { Folder } from "lucide-react";
import type { FolderNode } from "@/lib/folders/tree";
import { FolderRowMenu } from "./folder-row-menu";

export function FolderBranch({ node }: { node: FolderNode }) {
  return (
    <div>
      <FolderRow node={node} />
      {node.children.length > 0 && (
        <div className="ml-5 border-l border-outline-variant/60 pl-3">
          {node.children.map((child) => (
            <FolderBranch key={child.id} node={child} />
          ))}
        </div>
      )}
    </div>
  );
}

function FolderRow({ node }: { node: FolderNode }) {
  const top = node.depth === 1;

  return (
    <div className="flex min-h-14 items-center justify-between gap-gutter-sm rounded-default px-gutter-sm py-1.5 transition-colors hover:bg-surface-container-low">
      <Link
        href={`/dashboard?folder=${node.id}`}
        className="flex min-w-0 flex-1 items-center gap-3 rounded-sm py-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
      >
        <Folder
          aria-hidden="true"
          className={`size-6 shrink-0 ${top ? "text-primary" : "text-on-surface-variant"}`}
        />
        <span className={`min-w-0 truncate text-on-surface ${top ? "text-title-md" : "text-body-lg"}`}>
          {node.name}
        </span>
        <span className="shrink-0 text-body-sm tabular-nums text-on-surface-variant">
          {node.linkCount}
        </span>
      </Link>

      <FolderRowMenu
        id={node.id}
        name={node.name}
        depth={node.depth}
        subfolderCount={node.subfolderCount}
        linkCount={node.linkCount}
      />
    </div>
  );
}