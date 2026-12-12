'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import LearningTracks from '@/components/LearningTracks';

export default function TracksClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialTrackId = searchParams.get('track') ?? undefined;

  return (
    <LearningTracks
      initialTrackId={initialTrackId}
      onSelectNodeInExplorer={(nodeId) =>
        router.push(`/explore?node=${encodeURIComponent(nodeId)}`)
      }
    />
  );
}
