// src/lib/folders/tree.ts  (pure, safe to import anywhere)
export const MAX_FOLDER_DEPTH = 3;
export const MAX_FOLDERS = 200;

export type FolderRow = { id: string; name: string; parentId: string | null };

export type FolderNode = {
  id: string;
  name: string;
  parentId: string | null;
  depth: number; // root = 1
  path: string; // "Design / Inspiration"
  linkCount: number; // includes subfolders
  subfolderCount: number; // all descendants
  children: FolderNode[];
};

const collator = new Intl.Collator("en", { sensitivity: "base", numeric: true });

export function flatten(nodes: FolderNode[]): FolderNode[] {
  return nodes.flatMap((n) => [n, ...flatten(n.children)]);
}

export function collectIds(node: FolderNode): string[] {
  return [node.id, ...node.children.flatMap(collectIds)];
}

export function buildFolderTree(rows: FolderRow[], ownCounts: Map<string, number>) {
  const byParent = new Map<string | null, FolderRow[]>();
  for (const row of rows) {
    const list = byParent.get(row.parentId) ?? [];
    list.push(row);
    byParent.set(row.parentId, list);
  }

  function build(parentId: string | null, depth: number, parentPath: string): FolderNode[] {
    const siblings = [...(byParent.get(parentId) ?? [])].sort((a, b) =>
      collator.compare(a.name, b.name)
    );
    return siblings.map((row) => {
      const path = parentPath ? `${parentPath} / ${row.name}` : row.name;
      const children = build(row.id, depth + 1, path);
      return {
        id: row.id,
        name: row.name,
        parentId: row.parentId,
        depth,
        path,
        linkCount:
          (ownCounts.get(row.id) ?? 0) + children.reduce((n, c) => n + c.linkCount, 0),
        subfolderCount: children.reduce((n, c) => n + 1 + c.subfolderCount, 0),
        children,
      };
    });
  }

  const tree = build(null, 1, "");
  return { tree, flat: flatten(tree) };
}