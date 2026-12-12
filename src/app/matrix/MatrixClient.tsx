'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useAppShell } from '@/components/AppShell';
import ComparisonMatrix from '@/components/ComparisonMatrix';

export default function MatrixClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { spoilerShield } = useAppShell();
  const initialComicId = searchParams.get('comic') ?? undefined;

  return (
    <ComparisonMatrix
      spoilerShield={spoilerShield}
      initialComicId={initialComicId}
      onSelectNodeInExplorer={(nodeId) =>
        router.push(`/explore?node=${encodeURIComponent(nodeId)}`)
      }
    />
  );
}
