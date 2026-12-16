// Accent folding for place search, kept in sync between SQL and JavaScript.
// Only single-character mappings are used so PostgreSQL translate() can apply
// them without the unaccent extension. Every character is in Latin-1 or
// Windows-1252, so the same parameters work on UTF8 and WIN1252 databases.
const ACCENT_GROUPS: ReadonlyArray<readonly [string, string]> = [
  ['àáâãäå', 'a'],
  ['ç', 'c'],
  ['ð', 'd'],
  ['èéêë', 'e'],
  ['ìíîï', 'i'],
  ['ñ', 'n'],
  ['òóôõöø', 'o'],
  ['š', 's'],
  ['ùúûü', 'u'],
  ['ýÿ', 'y'],
  ['ž', 'z'],
];

function buildTable(): { from: string; to: string } {
  let from = '';
  let to = '';
  for (const [accented, base] of ACCENT_GROUPS) {
    for (const character of accented) {
      from += character + character.toUpperCase();
      to += base + base.toUpperCase();
    }
  }
  return { from, to };
}

const table = buildTable();

// Characters passed to translate() as bound parameters; equal length by construction.
export const ACCENT_TRANSLATE_FROM = table.from;
export const ACCENT_TRANSLATE_TO = table.to;

// Replace accented letters with their base letter, matching the SQL translate() call.
export function foldAccents(value: string): string {
  let result = '';
  for (const character of value) {
    const index = ACCENT_TRANSLATE_FROM.indexOf(character);
    result += index === -1 ? character : ACCENT_TRANSLATE_TO[index];
  }
  return result;
}
