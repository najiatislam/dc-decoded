import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const tokensPath = fileURLToPath(
  new URL('../src/lib/worldTokens.json', import.meta.url)
);
const worlds = JSON.parse(await readFile(tokensPath, 'utf8'));

const themes = {
  dark: {
    surfaces: ['#070911', '#101524', '#151C2D'],
    text: ['#F8FAFC', '#CBD5E1', '#A8B3C7', '#FBBF24'],
    button: '#F59E0B',
    buttonText: '#070911',
  },
  light: {
    surfaces: ['#F6F1E7', '#FFFFFF', '#F3ECDF'],
    text: ['#12151F', '#3F4658', '#4B5563', '#B04E09'],
    button: '#F59E0B',
    buttonText: '#12151F',
  },
};

function luminance(hex) {
  const values = hex
    .slice(1)
    .match(/.{2}/g)
    .map((channel) => parseInt(channel, 16) / 255)
    .map((channel) =>
      channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4
    );
  return values[0] * 0.2126 + values[1] * 0.7152 + values[2] * 0.0722;
}

function contrast(foreground, background) {
  const [lighter, darker] = [luminance(foreground), luminance(background)].sort(
    (a, b) => b - a
  );
  return (lighter + 0.05) / (darker + 0.05);
}

const rows = [];
for (const [worldId, palette] of Object.entries(worlds)) {
  const variants =
    worldId === 'default-by-medium'
      ? Object.keys(palette.mediumFallbacks).map(
          (medium) => `${worldId} (${medium})`
        )
      : [worldId];

  for (const label of variants) {
    for (const [themeName, theme] of Object.entries(themes)) {
      const ratios = theme.surfaces.flatMap((surface) =>
        theme.text.map((text) => contrast(text, surface))
      );
      ratios.push(contrast(theme.buttonText, theme.button));
      const minimum = Math.min(...ratios);
      rows.push({
        world: label,
        theme: themeName,
        minimum,
        status: minimum >= 4.5 ? 'PASS' : 'FAIL',
      });
    }
  }
}

console.log('| World / fallback | Theme | Minimum contrast | Result |');
console.log('| --- | --- | ---: | --- |');
for (const row of rows) {
  console.log(
    `| ${row.world} | ${row.theme} | ${row.minimum.toFixed(2)}:1 | ${row.status} |`
  );
}

const failures = rows.filter((row) => row.minimum < 4.5);
if (failures.length > 0) {
  console.error(
    `Contrast check failed for ${failures.map((row) => `${row.world}/${row.theme}`).join(', ')}`
  );
  process.exitCode = 1;
}
