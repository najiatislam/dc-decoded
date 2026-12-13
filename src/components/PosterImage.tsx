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
}: {
  node: LoreNode;
  width?: 342 | 500 | 780;
  priority?: boolean;
  className?: string;
  sizes?: string;
}) {
  const [failed, setFailed] = useState(false);
  const poster = getPoster(node.id);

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
      placeholder="blur"
      blurDataURL={SHARED_BLUR_DATA_URL}
      onError={() => setFailed(true)}
      onLoad={(event) => {
        const image = event.currentTarget;
        if (image.naturalWidth > 0 && image.naturalWidth < 100) setFailed(true);
      }}
      className={className}
    />
  );
}
