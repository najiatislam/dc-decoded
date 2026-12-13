import { readFile, writeFile } from 'node:fs/promises';

const token = process.env.TMDB_READ_TOKEN?.trim();
if (!token || token === 'your_token_here') {
  console.error('Missing TMDB_READ_TOKEN. Add it to .env.local, then run npm run posters.');
  process.exit(1);
}

const nodesUrl = new URL('../src/data/dcLoreGraph.ts', import.meta.url);
const overridesUrl = new URL('./tmdb-overrides.json', import.meta.url);
const outputUrl = new URL('../src/lib/posters.generated.json', import.meta.url);

const [nodesSource, overridesSource] = await Promise.all([
  readFile(nodesUrl, 'utf8'),
  readFile(overridesUrl, 'utf8'),
]);

const objectEntries = [];
for (const block of nodesSource.split(/\n\s*\{\s*\n/).slice(1)) {
  const id = block.match(/^\s*id:\s*'([^']+)'/)?.[1];
  const title = block.match(/\n\s*title:\s*'((?:\\.|[^'])*)'/)?.[1];
  const year = block.match(/\n\s*year:\s*(\d+)/)?.[1];
  const medium = block.match(/\n\s*medium:\s*'([^']+)'/)?.[1];
  if (id && title && year && medium) {
    objectEntries.push({
      id,
      title: title.replaceAll("\\'", "'"),
      medium,
      year: Number(year),
    });
  }
}

const overrides = JSON.parse(overridesSource);
const eligible = objectEntries.filter((node) =>
  node.medium === 'Live-Action Film' ||
  node.medium === 'Live-Action Series' ||
  node.medium === 'Animated Film' ||
  node.medium === 'Animated Series'
);

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function tmdbFetch(url, attempt = 0) {
  const response = await fetch(url, {
    headers: { Authorization: `Bearer ${token}`, accept: 'application/json' },
  });
  if (response.status === 429) {
    const retryAfter = Number(response.headers.get('retry-after') || 2);
    if (attempt >= 3) throw new Error('TMDB returned 429 too many times');
    await sleep((retryAfter + attempt) * 1000);
    return tmdbFetch(url, attempt + 1);
  }
  if (!response.ok) throw new Error(`TMDB ${response.status}: ${await response.text()}`);
  return response.json();
}

const out = {};
const table = [];
const lowConfidence = [];

for (const node of eligible) {
  try {
    const override = overrides[node.id];
    let type = override?.type;
    let tmdbId = override?.tmdbId;
    let candidates = [];

    if (!tmdbId) {
      type = node.medium === 'Live-Action Series' || node.medium === 'Animated Series' ? 'tv' : 'movie';
      const query = encodeURIComponent(node.title);
      const yearParam = type === 'tv' ? 'first_air_date_year' : 'year';
      const searchUrl = `https://api.themoviedb.org/3/search/${type}?query=${query}&${yearParam}=${node.year}&include_adult=false`;
      const searched = await tmdbFetch(searchUrl);
      candidates = searched.results?.slice(0, 5) ?? [];
      tmdbId = candidates[0]?.id;
    }

    if (!tmdbId) {
      table.push([node.id, node.title, 'UNMATCHED', '-', '-', '0']);
      lowConfidence.push(`${node.title} (${node.year})`);
      await sleep(250);
      continue;
    }

    const detail = await tmdbFetch(
      `https://api.themoviedb.org/3/${type}/${tmdbId}?append_to_response=images&include_image_language=en,null`
    );
    const detailTitle = type === 'tv' ? detail.name : detail.title;
    const detailYear = type === 'tv'
      ? Number(detail.first_air_date?.slice(0, 4))
      : Number(detail.release_date?.slice(0, 4));
    const confidence = override
      ? 1
      : candidates[0]?.id === tmdbId &&
          detailTitle?.toLowerCase() === node.title.toLowerCase() &&
          (!detailYear || detailYear === node.year)
        ? 1
        : 0.6;

    if (detail.poster_path || detail.backdrop_path) {
      out[node.id] = {
        posterPath: detail.poster_path,
        backdropPath: detail.backdrop_path,
        tmdbId,
        type,
        title: detailTitle || node.title,
        year: detailYear || node.year,
        confidence,
      };
    }

    table.push([
      node.id,
      node.title,
      detailTitle || '-',
      tmdbId,
      confidence.toFixed(2),
      detail.poster_path ? 'poster' : 'backdrop',
    ]);
    if (confidence < 0.8) lowConfidence.push(`${node.title} (${node.year})`);
    await sleep(250);
  } catch (error) {
    table.push([node.id, node.title, 'ERROR', '-', '-', String(error.message)]);
  }
}

await writeFile(outputUrl, `${JSON.stringify(out, null, 2)}\n`, 'utf8');

console.log('| Node ID | Source | TMDB match | TMDB ID | Confidence | Asset |');
console.log('|---|---|---|---:|---:|---|');
for (const row of table) console.log(`| ${row.map((value) => String(value).replaceAll('|', '\\|')).join(' | ')} |`);
console.log(`\nMatched: ${Object.keys(out).length}; Eligible: ${eligible.length}`);
console.log(`Low-confidence/unmatched: ${lowConfidence.length ? lowConfidence.join(', ') : 'none'}`);
