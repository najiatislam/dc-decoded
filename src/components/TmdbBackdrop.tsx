'use client';

import Image from 'next/image';
import { useState } from 'react';
import { getBackdrop } from '@/lib/posters';

export default function TmdbBackdrop({ nodeId }: { nodeId: string }) {
  const [failed, setFailed] = useState(false);
  const backdrop = getBackdrop(nodeId);
  if (!backdrop || failed) return null;

  return (
    <Image
      src={backdrop.src(1280)}
      alt=""
      fill
      priority={false}
      sizes="100vw"
      loading="eager"
      onError={() => setFailed(true)}
      className="node-tmdb-backdrop object-cover"
    />
  );
}
