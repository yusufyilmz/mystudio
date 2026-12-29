import type { SnapshotV1 } from "../core/snapshot.ts";

export const archiveMetadataKey = "mystudio-archive-root";

type ArchiveNode = { id: string; getPluginData?(key: string): string };

export const archiveMetadataValue = (id: string) => `v1:${id}`;

export function hasArchiveMetadata(node: ArchiveNode) {
  const marker = node.getPluginData?.(archiveMetadataKey);
  return marker === archiveMetadataValue(node.id) || marker === "true";
}

/** Local approval may propose a marker. Captures and offline snapshots keep the actual metadata. */
export function previewArchiveDestination(snapshot: SnapshotV1, proposedId?: string): SnapshotV1 {
  if (!proposedId) return snapshot;
  return {
    ...snapshot,
    nodes: snapshot.nodes.map((node) => {
      if (node.id !== proposedId) return node;
      if (node.archived) throw new Error("Archive metadata changed. Scan and preview again.");
      return { ...node, archived: true };
    }),
  };
}
