import { ImageResponse } from 'next/og';
import { notFound } from 'next/navigation';
import { LORE_NODES } from '@/data/dcLoreGraph';
import { resolveWorld } from '@/lib/worlds';

export const alt = 'Original DC Decoded story artwork';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default async function OpenGraphImage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const node = LORE_NODES.find((item) => item.id === id);
  if (!node) notFound();

  const world = resolveWorld(node);
  const primary = world.dark['--world-primary'];
  const glow = world.dark['--world-glow'];
  const secondary = world.dark['--world-secondary'];

  return new ImageResponse(
    (
      <div
        style={{
          display: 'flex',
          position: 'relative',
          width: '100%',
          height: '100%',
          overflow: 'hidden',
          alignItems: 'center',
          backgroundColor: '#070911',
          backgroundImage: `linear-gradient(120deg, #070911 14%, ${primary} 100%)`,
          color: '#f8fafc',
          fontFamily: 'Arial, sans-serif',
        }}
      >
        <div
          style={{
            display: 'flex',
            position: 'absolute',
            right: -120,
            top: -150,
            width: 620,
            height: 620,
            border: `2px solid ${glow}`,
            borderRadius: 999,
            opacity: 0.6,
          }}
        />
        <div
          style={{
            display: 'flex',
            position: 'absolute',
            right: 20,
            top: -40,
            width: 400,
            height: 400,
            border: `1px solid ${secondary}`,
            borderRadius: 999,
            opacity: 0.5,
          }}
        />
        <div
          style={{
            display: 'flex',
            position: 'absolute',
            right: 0,
            bottom: 0,
            width: 480,
            height: 190,
            background: `linear-gradient(145deg, transparent, ${glow})`,
            opacity: 0.18,
            transform: 'skewY(-12deg)',
          }}
        />
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            position: 'relative',
            width: 850,
            padding: '72px 80px',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 14,
              marginBottom: 26,
              color: secondary,
              fontSize: 22,
              letterSpacing: 4,
              textTransform: 'uppercase',
            }}
          >
            DC Decoded <span style={{ color: '#cbd5e1' }}>·</span> {world.label}
          </div>
          <div
            style={{
              display: 'flex',
              fontSize: 62,
              fontWeight: 700,
              lineHeight: 1.08,
              letterSpacing: -1,
              textWrap: 'balance',
            }}
          >
            {node.title}
          </div>
          <div
            style={{
              display: 'flex',
              marginTop: 24,
              color: '#cbd5e1',
              fontSize: 28,
            }}
          >
            {node.year} <span style={{ margin: '0 12px' }}>·</span> {node.medium}
          </div>
          <div
            style={{
              display: 'flex',
              width: 108,
              height: 5,
              marginTop: 34,
              borderRadius: 99,
              background: secondary,
            }}
          />
        </div>
      </div>
    ),
    size
  );
}
