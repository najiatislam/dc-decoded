import type { Metadata } from 'next';
import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { CONNECTION_EDGES, LORE_NODES } from '@/data/dcLoreGraph';
import NodeDetailClient from './NodeDetailClient';

export function generateStaticParams() {
  return LORE_NODES.map((node) => ({ id: node.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const node = LORE_NODES.find((item) => item.id === id);

  if (!node) {
    return {
      title: 'Story Not Found',
      description: 'The requested DC continuity entry was not found.',
    };
  }

  return {
    title: `${node.title} (${node.year}) — ${node.medium}`,
    description: node.beginnerSummary,
    alternates: {
      canonical: `/node/${node.id}`,
    },
    openGraph: {
      title: `${node.title} (${node.year}) | DC Decoded`,
      description: node.beginnerSummary,
      type: 'article',
      url: `https://dc-decoded.vercel.app/node/${node.id}`,
    },
  };
}

export default function NodeDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={null}>
      <NodeDetailContent params={params} />
    </Suspense>
  );
}

async function NodeDetailContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const node = LORE_NODES.find((item) => item.id === id);

  if (!node) {
    notFound();
  }

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CreativeWork',
    name: node.title,
    datePublished: String(node.year),
    description: node.beginnerSummary,
    genre: node.medium,
    url: `https://dc-decoded.vercel.app/node/${node.id}`,
    creator: node.creators.map((creator) => ({
      '@type': 'Person',
      name: creator,
    })),
    character: node.keyCharacters.map((character) => ({
      '@type': 'Person',
      name: character,
    })),
    isPartOf: {
      '@type': 'CreativeWorkSeries',
      name: node.universe,
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <NodeDetailClient
        node={node}
        allNodes={LORE_NODES}
        edges={CONNECTION_EDGES}
      />
    </>
  );
}
