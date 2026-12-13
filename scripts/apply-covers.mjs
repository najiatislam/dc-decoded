import { readFile, writeFile } from 'node:fs/promises';

const overridesUrl = new URL('./cover-overrides.json', import.meta.url);
const outputUrl = new URL('../src/lib/covers.generated.json', import.meta.url);
const nodesUrl = new URL('../src/data/dcLoreGraph.ts', import.meta.url);

const [overridesSource, nodesSource] = await Promise.all([
  readFile(overridesUrl, 'utf8'),
  readFile(nodesUrl, 'utf8'),
]);
const overrides = JSON.parse(overridesSource);

const nodes = new Map();
for (const block of nodesSource.split(/\n\s*\{\s*\n/).slice(1)) {
  const id = block.match(/^\s*id:\s*'([^']+)'/)?.[1];
  const title = block.match(/\n\s*title:\s*'((?:\\.|[^'])*)'/)?.[1]?.replaceAll("\\'", "'");
  const year = block.match(/\n\s*year:\s*(\d+)/)?.[1];
  const medium = block.match(/\n\s*medium:\s*'([^']+)'/)?.[1];
  if (id && title && year && medium) {
    nodes.set(id, { title, year: Number(year), medium });
  }
}

const output = {};
const missing = [];

for (const [nodeId, override] of Object.entries(overrides)) {
  if (override?.skip) continue;
  if (!override?.coverId || !Number.isInteger(override.coverId) || override.coverId <= 0) continue;
  const node = nodes.get(nodeId);
  if (!node) continue;
  output[nodeId] = {
    coverId: override.coverId,
    title: node.title,
    author: '',
    confidence: 1,
    matchedBy: 'approved override',
  };
}

for (const [nodeId, node] of nodes) {
  if (node.medium !== 'Comic Arc') continue;
  if (output[nodeId]) continue;
  const override = overrides[nodeId];
  missing.push(`${node.title} (${node.year}) - ${override?.skip ? 'explicitly skipped' : 'not approved in cover-overrides.json'}`);
}

await writeFile(outputUrl, `${JSON.stringify(output, null, 2)}\n`, 'utf8');

console.log(`Approved covers: ${Object.keys(output).length}`);
for (const line of missing) console.log(`NO APPROVED COVER: ${line}`);
