'use client';

import Image from 'next/image';
import { useState } from 'react';
import type { LoreNode } from '@/types/lore';
import { getPoster, SHARED_BLUR_DATA_URL } from '@/lib/posters';
import GeneratedCover from '@/components/GeneratedCover';

export default function PosterImage({
  node,
  width = 342,
  priority = false,
  className = '',
  sizes,
  showSkeleton = false,
}: {
  node: LoreNode;
  width?: 342 | 500 | 780;
  priority?: boolean;
  className?: string;
  sizes?: string;
  showSkeleton?: boolean;
}) {
  const [failedNodeId, setFailedNodeId] = useState<string | null>(null);
  const [loadedNodeId, setLoadedNodeId] = useState<string | null>(null);
  const poster = getPoster(node.id);
  const failed = failedNodeId === node.id;

  if (!poster || failed) {
    return (
      <GeneratedCover
        node={node}
        className={className || 'h-full w-full'}
      />
    );
  }

  const height = Math.round((width * 3) / 2);
  return (
    <>
      {showSkeleton && loadedNodeId !== node.id && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 flex flex-col gap-3 bg-[var(--surface-subtle)] p-3 motion-safe:animate-pulse motion-reduce:animate-none"
        >
          <span className="h-4 w-2/3 rounded bg-[var(--border)]" />
          <span className="h-3 w-full rounded bg-[var(--border)]" />
          <span className="h-3 w-4/5 rounded bg-[var(--border)]" />
        </span>
      )}
      <Image
        src={poster.src(width)}
        alt={
          poster.credit === 'Open Library'
            ? `Cover of ${node.title} (${node.year})`
            : poster.alt
        }
        width={width}
        height={height}
        priority={priority}
        sizes={sizes}
        loading={priority ? undefined : 'lazy'}
        unoptimized={poster.credit === 'Open Library'}
        placeholder="blur"
        blurDataURL={SHARED_BLUR_DATA_URL}
        onError={() => setFailedNodeId(node.id)}
        onLoad={(event) => {
          if (event.currentTarget.naturalWidth < 80) {
            setFailedNodeId(node.id);
          } else {
            setLoadedNodeId(node.id);
          }
        }}
        className={className}
      />
    </>
  );
}
