'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAppShell } from '@/components/AppShell';
import EditorialHub from '@/components/EditorialHub';
import NodeInspector from '@/components/NodeInspector';
import { CONNECTION_EDGES, LORE_NODES } from '@/data/dcLoreGraph';
import { recordLastVisitedNode } from '@/lib/progressStore';

export default function HomePage() {
  const router = useRouter();
  const { spoilerShield, openGlossaryDrawer } = useAppShell();
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);

  const nodeMap = useMemo(
    () => new Map(LORE_NODES.map((node) => [node.id, node])),
    []
  );

  const selectedNode = useMemo(
    () => (selectedNodeId ? nodeMap.get(selectedNodeId) ?? null : null),
    [nodeMap, selectedNodeId]
  );

  const handleSelectNode = (nodeId: string) => {
    setSelectedNodeId((prev) => {
      const next = prev === nodeId ? null : nodeId;
      if (next) {
        recordLastVisitedNode(next);
      }
      return next;
    });
  };

  const handleQuickSearchToExplorer = (query: string) => {
    const trimmed = query.trim();
    if (trimmed) {
      router.push(`/explore?q=${encodeURIComponent(trimmed)}`);
    } else {
      router.push('/explore');
    }
  };

  return (
    <>
      <EditorialHub
        selectedNodeId={selectedNodeId}
        onSelectNode={handleSelectNode}
        onQuickSearchToExplorer={handleQuickSearchToExplorer}
      />

      {selectedNode && (
        <div
          className="fixed inset-x-0 top-[var(--header-height)] bottom-[var(--mobile-nav-height)] z-40 flex justify-end bg-black/75 backdrop-blur-xs nav:bottom-0"
          role="dialog"
          aria-modal="true"
          aria-label={`Lore details for ${selectedNode.title}`}
        >
          <button
            type="button"
            aria-label="Close lore inspector drawer"
            onClick={() => setSelectedNodeId(null)}
            className="absolute inset-0 cursor-default"
          />
          <div className="relative z-10 h-full w-full max-w-xl overflow-y-auto border-l border-[var(--border)] bg-[var(--bg)] p-4 shadow-2xl sm:p-5">
            <NodeInspector
              node={selectedNode}
              allNodes={LORE_NODES}
              edges={CONNECTION_EDGES}
              spoilerShield={spoilerShield}
              onSelectNode={(nodeId) => {
                recordLastVisitedNode(nodeId);
                setSelectedNodeId(nodeId);
              }}
              onOpenGlossaryTerm={(termId) => openGlossaryDrawer(termId)}
              onClose={() => setSelectedNodeId(null)}
            />
          </div>
        </div>
      )}
    </>
  );
}
