import {readFile, mkdir, writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';

const source = new URL('../email-studio/', import.meta.url);
const [layout, catalogText, aiClient, runClient, backupClient, masterPrompt, profileClient, factChecker, routeFinder] = await Promise.all(
  ['studio.html', 'catalog.json', 'refine-client.js', 'run-workspace.js', 'backup-folder.js', 'master-prompt.txt', 'business-profiles.js', 'refine-facts.js', 'route-finder.js'].map(name => readFile(new URL(name, source), 'utf8'))
);
const catalog = JSON.parse(catalogText);
const ids = new Set();
for (const template of catalog) {
  assert.match(template.id, /^[a-z0-9-]+$/);
  assert(!ids.has(template.id), 'Duplicate template ID: ' + template.id);
  ids.add(template.id);
  const declared = template.fields.map(field => field.key).sort();
  for (const [subject, body] of [[template.subject, template.body], [template.subjectAr, template.bodyAr]]) {
    assert(subject?.trim() && body?.trim(), 'Incomplete language variant: ' + template.id);
    const tokens = Array.from((subject + ' ' + body).matchAll(/\{\{([a-zA-Z0-9_]+)\}\}/g), m => m[1]);
    assert.deepEqual([...new Set(tokens)].sort(), declared, 'Field mismatch: ' + template.id);
  }
}
for (const marker of ['/*__CATALOG__*/', '/*__AI__*/', '/*__RUN_WORKSPACE__*/', '/*__BUSINESS_PROFILES__*/', '/*__ROUTE_FINDER__*/']) {
  assert.equal(layout.split(marker).length, 2, 'Expected one insertion point for ' + marker);
}
// Escape HTML-sensitive characters even if a future catalog entry contains literal markup.
const safeJson = JSON.stringify(catalog).replace(/</g, '\\u003c');
const edition = masterPrompt.match(/^Edition ([\d.]+)\b/m)?.[1];
assert(edition, 'Master prompt must declare an edition');
const promptJson = JSON.stringify({version:edition, text:masterPrompt}).replace(/</g, '\\u003c');
const runModule = 'window.ET_MASTER_PROMPT = ' + promptJson + ';\n' + backupClient + '\n' + runClient;
const refinement = factChecker + '\n' + aiClient;
const release = createHash('sha256').update(layout).update(safeJson).update(refinement).update(runModule).update(profileClient).update(routeFinder).digest('hex');
const html = layout
  .replace('</head>', '<meta name="nasaq-et-release" content="' + release + '">\n</head>')
  .replace('/*__CATALOG__*/', () => 'window.ET_CATALOG = ' + safeJson + ';')
  .replace('/*__AI__*/', () => refinement)
  .replace('/*__RUN_WORKSPACE__*/', () => runModule)
  .replace('/*__BUSINESS_PROFILES__*/', () => profileClient)
  .replace('/*__ROUTE_FINDER__*/', () => routeFinder);
const out = new URL('../public/ET/', import.meta.url);
await mkdir(out, {recursive: true});
await writeFile(new URL('index.html', out), html);
console.log('Built NASAQ Email Studio with ' + catalog.length + ' bilingual templates.');
