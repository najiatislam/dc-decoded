import type { Metadata } from 'next';
import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { CONNECTION_EDGES, LORE_NODES } from '@/data/dcLoreGraph';
import { getPoster } from '@/lib/posters';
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

  const description = `Explore a spoiler-safe continuity guide to ${node.title} (${node.year}), with universe context and adaptation links.`;
  const poster = getPoster(node.id);
  const image = poster
    ? {
        url: poster.src(500),
        width: 500,
        height: 750,
        alt: poster.alt,
      }
    : {
        url: `/node/${node.id}/opengraph-image`,
        width: 1200,
        height: 630,
        alt: `Original ${node.title} continuity artwork`,
      };

  return {
    title: `${node.title} (${node.year}) — ${node.medium}`,
    description,
    alternates: {
      canonical: `/node/${node.id}`,
    },
    openGraph: {
      title: `${node.title} (${node.year}) | DC Decoded`,
      description,
      type: 'article',
      url: `https://dc-decoded.vercel.app/node/${node.id}`,
      images: [image],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${node.title} (${node.year}) | DC Decoded`,
      description,
      images: [image.url],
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

  const description = `A spoiler-safe continuity guide to ${node.title} (${node.year}) in ${node.universe}.`;
  const schemaType =
    node.medium === 'Comic Arc'
      ? 'Book'
      : node.medium.endsWith('Series')
        ? 'TVSeries'
        : 'Movie';
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': schemaType,
    name: node.title,
    datePublished: String(node.year),
    description,
    genre: node.medium,
    url: `https://dc-decoded.vercel.app/node/${node.id}`,
    author: node.creators.map((creator) => ({
      '@type': 'Person',
      name: creator,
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
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c'),
        }}
      />
      <NodeDetailClient
        node={node}
        allNodes={LORE_NODES}
        edges={CONNECTION_EDGES}
      />
    </>
  );
}
