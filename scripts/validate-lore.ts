import { CONNECTION_EDGES, LORE_NODES } from '../src/data/dcLoreGraph';
import { GLOSSARY_TERMS } from '../src/data/glossary';
import { LEARNING_TRACKS } from '../src/data/learningTracks';

type WithId = { id: string };

function findDuplicateIds<T extends WithId>(items: T[]): string[] {
  const seen = new Set<string>();
  const duplicates = new Set<string>();

  for (const item of items) {
    if (seen.has(item.id)) {
      duplicates.add(item.id);
    } else {
      seen.add(item.id);
    }
  }

  return [...duplicates].sort();
}

function formatList(values: string[]): string {
  return values.map((value) => `  - ${value}`).join('\n');
}

function main(): void {
  const errors: string[] = [];

  const nodeIds = new Set(LORE_NODES.map((node) => node.id));
  const glossaryIds = new Set(GLOSSARY_TERMS.map((term) => term.id));

  const loreNodeDuplicates = findDuplicateIds(LORE_NODES);
  if (loreNodeDuplicates.length > 0) {
    errors.push(
      `[LORE_NODES] Duplicate id values found:\n${formatList(loreNodeDuplicates)}`,
    );
  }

  const edgeDuplicates = findDuplicateIds(CONNECTION_EDGES);
  if (edgeDuplicates.length > 0) {
    errors.push(
      `[CONNECTION_EDGES] Duplicate id values found:\n${formatList(edgeDuplicates)}`,
    );
  }

  const glossaryDuplicates = findDuplicateIds(GLOSSARY_TERMS);
  if (glossaryDuplicates.length > 0) {
    errors.push(
      `[GLOSSARY_TERMS] Duplicate id values found:\n${formatList(glossaryDuplicates)}`,
    );
  }

  const trackDuplicates = findDuplicateIds(LEARNING_TRACKS);
  if (trackDuplicates.length > 0) {
    errors.push(
      `[LEARNING_TRACKS] Duplicate id values found:\n${formatList(trackDuplicates)}`,
    );
  }

  const missingEdgeNodeRefs: string[] = [];
  for (const edge of CONNECTION_EDGES) {
    if (!nodeIds.has(edge.sourceId)) {
      missingEdgeNodeRefs.push(
        `${edge.id}: sourceId "${edge.sourceId}" does not exist in LORE_NODES`,
      );
    }
    if (!nodeIds.has(edge.targetId)) {
      missingEdgeNodeRefs.push(
        `${edge.id}: targetId "${edge.targetId}" does not exist in LORE_NODES`,
      );
    }
  }
  if (missingEdgeNodeRefs.length > 0) {
    errors.push(
      `[CONNECTION_EDGES] Invalid sourceId/targetId references:\n${formatList(missingEdgeNodeRefs)}`,
    );
  }

  const missingGlossaryRefs: string[] = [];
  for (const node of LORE_NODES) {
    for (const termId of node.glossaryTerms) {
      if (!glossaryIds.has(termId)) {
        missingGlossaryRefs.push(
          `${node.id}: glossary term "${termId}" does not exist in GLOSSARY_TERMS`,
        );
      }
    }
  }
  if (missingGlossaryRefs.length > 0) {
    errors.push(
      `[LORE_NODES] Invalid glossaryTerms references:\n${formatList(missingGlossaryRefs)}`,
    );
  }

  const missingTrackNodeRefs: string[] = [];
  for (const track of LEARNING_TRACKS) {
    for (const nodeId of track.stepNodeIds) {
      if (!nodeIds.has(nodeId)) {
        missingTrackNodeRefs.push(
          `${track.id}: step nodeId "${nodeId}" does not exist in LORE_NODES`,
        );
      }
    }
  }
  if (missingTrackNodeRefs.length > 0) {
    errors.push(
      `[LEARNING_TRACKS] Invalid stepNodeIds references:\n${formatList(missingTrackNodeRefs)}`,
    );
  }

  if (errors.length > 0) {
    console.error('Lore data validation failed.');
    for (const error of errors) {
      console.error(`\n${error}`);
    }
    process.exit(1);
  }

  console.log('Lore data validation passed.');
  console.log(`Nodes: ${LORE_NODES.length}`);
  console.log(`Edges: ${CONNECTION_EDGES.length}`);
  console.log(`Glossary terms: ${GLOSSARY_TERMS.length}`);
  console.log(`Learning tracks: ${LEARNING_TRACKS.length}`);
}

main();
