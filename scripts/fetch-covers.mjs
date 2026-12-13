import { readFile, writeFile } from 'node:fs/promises';

const nodesUrl = new URL('../src/data/dcLoreGraph.ts', import.meta.url);
const overridesUrl = new URL('./cover-overrides.json', import.meta.url);
const candidatesUrl = new URL('./cover-candidates.json', import.meta.url);
const reviewUrl = new URL('./cover-review.html', import.meta.url);

const [nodesSource, overridesSource] = await Promise.all([
  readFile(nodesUrl, 'utf8'),
  readFile(overridesUrl, 'utf8'),
]);
const overrides = JSON.parse(overridesSource);

function normalize(value) {
  return value
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9]+/g, ' ')
    .replace(/\b(dc|the)\b/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function normalizedTitle(value) {
  let title = normalize(value);
  const colonIndex = title.indexOf(':');
  if (colonIndex >= 0) title = title.slice(colonIndex + 1).trim();
  return title;
}

function titleClearMatch(nodeTitle, candidateTitle) {
  const node = normalizedTitle(nodeTitle);
  const candidate = normalizedTitle(candidateTitle);
  if (!node || !candidate) return false;
  if (node === candidate) return true;
  return candidate.includes(node) || node.includes(candidate);
}

function authorSurnames(creators) {
  return creators
    .map((creator) => creator.normalize('NFKD').replace(/[^a-zA-Z ]+/g, ' ').trim().split(/\s+/).filter(Boolean).at(-1)?.toLowerCase())
    .filter(Boolean);
}

function authorMatches(creators, candidateAuthors) {
  const surnames = authorSurnames(creators);
  const authors = candidateAuthors.map(normalize);
  return surnames.some((surname) => authors.some((author) => author.includes(surname)));
}

function titleIsRejected(candidateTitle) {
  const title = normalize(candidateTitle);
  const rejected = [
    'omnibus',
    'absolute',
    'deluxe',
    'box set',
    'boxed set',
    'companion',
    'guide',
    'art of',
    'tie in',
    'sketchbook',
  ];
  return rejected.some((term) => title.includes(term)) ||
    /\bvolume\s+[234]\b/.test(title);
}

function parseImageDimensions(bytes) {
  if (bytes.length >= 24 && bytes[0] === 0xff && bytes[1] === 0xd8) {
    let offset = 2;
    while (offset + 9 < bytes.length) {
      if (bytes[offset] !== 0xff) {
        offset += 1;
        continue;
      }
      const marker = bytes[offset + 1];
      const segmentLength = bytes.readUInt16BE(offset + 2);
      if (marker >= 0xc0 && marker <= 0xc3) {
        const height = bytes.readUInt16BE(offset + 5);
        const width = bytes.readUInt16BE(offset + 7);
        return { width, height };
      }
      offset += 2 + segmentLength;
    }
  }
  if (bytes.length >= 24 && bytes.toString('ascii', 1, 4) === 'PNG') {
    return { width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20) };
  }
  return null;
}

const nodes = [];
for (const block of nodesSource.split(/\n\s*\{\s*\n/).slice(1)) {
  const id = block.match(/^\s*id:\s*'([^']+)'/)?.[1];
  const title = block.match(/\n\s*title:\s*'((?:\\.|[^'])*)'/)?.[1]?.replaceAll("\\'", "'");
  const year = block.match(/\n\s*year:\s*(\d+)/)?.[1];
  const medium = block.match(/\n\s*medium:\s*'([^']+)'/)?.[1];
  const creatorsBlock = block.match(/\n\s*creators:\s*\[([\s\S]*?)\],/)?.[1];
  const creators = creatorsBlock
    ? [...creatorsBlock.matchAll(/'((?:\\.|[^'])*)'/g)].map((match) => match[1].replaceAll("\\'", "'"))
    : [];
  if (id && title && year && medium === 'Comic Arc') {
    nodes.push({ id, title, year: Number(year), creators });
  }
}

const missingVariants = {
  'dkr-comic': ['The Dark Knight Returns', 'The Dark Knight Returns Frank Miller', 'Batman Dark Knight Returns'],
  'supergirl-wot': ['Woman of Tomorrow', 'Supergirl Woman of Tomorrow', 'Supergirl Woman of Tomorrow Tom King'],
  'batman-year-one': ['Year One', 'Batman Year One Frank Miller', 'Batman Year One David Mazzucchelli'],
  'green-lantern-earth-one': ['Earth One', 'Green Lantern Earth One', 'Green Lantern Earth One Gabriel Hardman'],
  'wonder-woman-hiketeia-2002': ['Hiketeia', 'Wonder Woman Hiketeia', 'Wonder Woman Hiketeia Greg Rucka'],
  'aquaman-throne-of-atlantis-2012': ['Throne of Atlantis', 'Aquaman Throne of Atlantis', 'Aquaman Throne of Atlantis Geoff Johns'],
  'green-lantern-rebirth-2004': ['Rebirth', 'Green Lantern Rebirth', 'Green Lantern Rebirth Geoff Johns'],
  'judas-contract-1984': ['The New Teen Titans: The Judas Contract', 'Judas Contract', 'Judas Contract Marv Wolfman'],
};

async function fetchWithRetry(url, attempt = 0) {
  const response = await fetch(url, {
    headers: { 'User-Agent': 'DCDecoded/1.0 (contact: https://github.com/najiatislam/dc-decoded)' },
  });
  if (response.status === 429) {
    if (attempt >= 3) throw new Error('Open Library returned 429 too many times');
    await new Promise((resolve) => setTimeout(resolve, (2 + attempt) * 1000));
    return fetchWithRetry(url, attempt + 1);
  }
  if (!response.ok) throw new Error(`Open Library ${response.status}: ${await response.text()}`);
  return response.json();
}

async function inspectCover(coverId) {
  try {
    const response = await fetch(`https://covers.openlibrary.org/b/id/${coverId}-M.jpg`);
    if (!response.ok) return null;
    const bytes = Buffer.from(await response.arrayBuffer());
    const size = parseImageDimensions(bytes);
    if (!size) return null;
    if (size.width < 150) return null;
    const ratio = size.width / size.height;
    if (ratio < 0.55 || ratio > 0.8) return null;
    return size;
  } catch {
    return null;
  }
}

const alreadyApproved = {
  'flashpoint-comic': 8765388,
  'all-star-superman': 11956378,
  'long-halloween': 14681206,
  'kingdom-come': 8765730,
  'crisis-1985-comic': 749280,
  'watchmen-1986-comic': 7774899,
};

const candidateOutput = {};
const table = [];
const missing = [];

for (const node of nodes) {
  if (overrides[node.id]?.skip) {
    table.push([node.id, node.title, 'SKIPPED', '-']);
    if (node.id !== 'infinite-crisis-2005') missing.push(`${node.title} (${node.year}) - explicitly skipped`);
    continue;
  }
  if (alreadyApproved[node.id]) continue;
  if (!missingVariants[node.id]) continue;

  const candidates = new Map();
  for (const variant of missingVariants[node.id]) {
    const url = `https://openlibrary.org/search.json?title=${encodeURIComponent(variant)}&fields=key,title,author_name,first_publish_year,publisher,cover_i&limit=5`;
    try {
      const search = await fetchWithRetry(url);
      for (const candidate of search.docs ?? []) {
        if (!Number.isInteger(candidate.cover_i) || candidate.cover_i <= 0) continue;
        if (titleIsRejected(candidate.title || '')) continue;
        if (!titleClearMatch(node.title, candidate.title || '')) continue;
        const candidateAuthors = candidate.author_name || [];
        if (!authorMatches(node.creators, candidateAuthors)) continue;
        const size = await inspectCover(candidate.cover_i);
        if (!size) continue;

        const exactTitle = normalizedTitle(node.title) === normalizedTitle(candidate.title || '') ? 1 : 0.75;
        const authorScore = authorMatches(node.creators, candidateAuthors) ? 0.25 : 0;
        const yearProximity = candidate.first_publish_year && Math.abs(candidate.first_publish_year - node.year) <= 2 ? 0.1 : 0.05;
        const publisherScore = (candidate.publisher || []).some((publisher) =>
          /\b(dc comics|vertigo)\b/i.test(publisher)
        ) ? 0.05 : 0;
        const score = exactTitle * 0.6 + authorScore + yearProximity + publisherScore;
        const existing = candidates.get(candidate.cover_i);
        if (!existing || score > existing.score) {
          candidates.set(candidate.cover_i, {
            coverId: candidate.cover_i,
            title: candidate.title || node.title,
            authors: candidateAuthors,
            firstPublishYear: candidate.first_publish_year ?? null,
            publisher: (candidate.publisher || []).slice(0, 3),
            score: Number(score.toFixed(3)),
            previewUrl: `https://covers.openlibrary.org/b/id/${candidate.cover_i}-M.jpg`,
            dimensions: size,
          });
        }
      }
    } catch (error) {
      table.push([node.id, node.title, 'SEARCH ERROR', String(error.message)]);
    }
    await new Promise((resolve) => setTimeout(resolve, 1000));
  }

  const top = [...candidates.values()].sort((a, b) => b.score - a.score).slice(0, 3);
  candidateOutput[node.id] = top;
  table.push([node.id, node.title, top.length ? `${top.length} candidates` : 'NO CANDIDATES', top.map((item) => item.coverId).join(', ') || '-']);
  if (!top.length) missing.push(`${node.title} (${node.year}) - no strict title/author/dimension match`);
  await new Promise((resolve) => setTimeout(resolve, 1000));
}

await writeFile(candidatesUrl, `${JSON.stringify(candidateOutput, null, 2)}\n`, 'utf8');

const reviewRows = [];
for (const node of nodes) {
  if (!missingVariants[node.id] && !alreadyApproved[node.id]) continue;
  const candidates = alreadyApproved[node.id]
    ? [{
        coverId: alreadyApproved[node.id],
        title: node.title,
        authors: node.creators,
        firstPublishYear: node.year,
        publisher: ['DC Comics'],
        score: 1,
        previewUrl: `https://covers.openlibrary.org/b/id/${alreadyApproved[node.id]}-M.jpg`,
      }]
    : candidateOutput[node.id] ?? [];
  reviewRows.push({ node, candidates });
}

const esc = (value) => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const reviewHtml = `<!doctype html>
<html><head><meta charset="utf-8"><title>DC Decoded Cover Review</title>
<style>
body{font-family:system-ui,sans-serif;background:#f6f1e7;color:#12151f;margin:0;padding:32px}
.node{display:grid;grid-template-columns:220px repeat(3,minmax(160px,1fr));gap:24px;border-bottom:1px solid #cfc2ad;padding:24px 0}
.meta h2{margin:0 0 8px}.meta p{margin:4px 0;color:#4b5563}
.candidate{border:1px solid #cfc2ad;border-radius:12px;padding:12px;background:#fff}
.candidate img{display:block;width:150px;height:225px;object-fit:cover;border:1px solid #cfc2ad;border-radius:6px}
.candidate code{display:block;margin-top:10px;white-space:pre-wrap;overflow-wrap:anywhere;font-size:12px}
@media(max-width:900px){.node{grid-template-columns:1fr 1fr}.meta{grid-column:1/-1}}
</style></head><body>
<h1>DC Decoded Cover Review</h1>
${reviewRows.map(({ node, candidates }) => `<section class="node">
<div class="meta"><h2>${esc(node.title)}</h2><p>${esc(node.creators.join(', '))}</p><p>${node.year}</p></div>
${candidates.map((candidate) => `<article class="candidate">
<img src="${esc(candidate.previewUrl)}" alt="Cover candidate ${candidate.coverId} for ${esc(node.title)}">
<p><strong>Cover ID:</strong> ${candidate.coverId}</p>
<p>${esc(candidate.title)} · ${candidate.firstPublishYear ?? 'Unknown year'} · score ${candidate.score}</p>
<code>"${node.id}": { "coverId": ${candidate.coverId} }</code>
</article>`).join('')}
</section>`).join('')}
</body></html>`;
await writeFile(reviewUrl, reviewHtml, 'utf8');

console.log('| Node ID | Source | Status | Candidate IDs |');
console.log('|---|---|---|---|');
for (const row of table) {
  console.log(`| ${row.map((value) => String(value).replaceAll('|', '\\|')).join(' | ')} |`);
}
for (const line of missing) console.log(`NO APPROVED COVER: ${line}`);
console.log(`Review page: ${reviewUrl.pathname}`);
