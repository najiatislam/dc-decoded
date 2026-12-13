import generatedPosters from './posters.generated.json';
import generatedCovers from './covers.generated.json';
import { ENABLE_COMIC_COVERS } from './config';

export type PosterWidth = 342 | 500 | 780 | 1280;

export interface PosterAsset {
  src: (width?: PosterWidth) => string;
  alt: string;
  credit: 'TMDB' | 'Open Library';
  kind: 'poster' | 'backdrop' | 'cover';
  tmdbId?: number;
  type?: 'movie' | 'tv';
  coverId?: number;
}

export interface GeneratedPosterRecord {
  posterPath: string | null;
  backdropPath: string | null;
  tmdbId: number;
  type: 'movie' | 'tv';
  title: string;
  year: number;
  confidence: number;
}

const records = generatedPosters as Record<string, GeneratedPosterRecord>;
const covers = generatedCovers as Record<string, { coverId: number; confidence: number }>;

export function getPoster(nodeId: string): PosterAsset | null {
  const record = records[nodeId];
  if (record?.posterPath) {
    const path = record.posterPath;
    return {
      src: (width = 342) => `https://image.tmdb.org/t/p/w${width}${path}`,
      alt: `Poster for ${record.title} (${record.year})`,
      credit: 'TMDB',
      kind: 'poster',
      tmdbId: record.tmdbId,
      type: record.type,
    };
  }

  if (ENABLE_COMIC_COVERS) {
    const cover = covers[nodeId];
    if (cover?.coverId) {
      return {
        src: (width = 342) =>
          `https://covers.openlibrary.org/b/id/${cover.coverId}-${width === 500 ? 'L' : 'M'}.jpg`,
        alt: `Cover for ${record?.title ?? nodeId}`,
        credit: 'Open Library',
        kind: 'cover',
        coverId: cover.coverId,
      };
    }
  }
  return null;
}

export function getBackdrop(nodeId: string): PosterAsset | null {
  const record = records[nodeId];
  if (!record?.backdropPath) return null;

  return {
    src: (width = 1280) => `https://image.tmdb.org/t/p/w${width}${record.backdropPath}`,
    alt: `Backdrop for ${record.title} (${record.year})`,
    credit: 'TMDB',
    kind: 'backdrop',
    tmdbId: record.tmdbId,
    type: record.type,
  };
}

export function hasPosterRecord(nodeId: string): boolean {
  return Boolean(records[nodeId]?.posterPath);
}

export const SHARED_BLUR_DATA_URL =
  'data:image/svg+xml;charset=utf-8,%3Csvg xmlns="http://www.w3.org/2000/svg" width="342" height="513"%3E%3Crect width="100%25" height="100%25" fill="%23101624"/%3E%3C/svg%3E';
