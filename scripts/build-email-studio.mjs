import {readFile, mkdir, writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';

const source = new URL('../email-studio/', import.meta.url);
const [layout, catalogText, aiClient, runClient, backupClient, masterPrompt, profileClient, factChecker, routeFinder, planner, planningText] = await Promise.all(
  ['studio.html', 'catalog.json', 'refine-client.js', 'run-workspace.js', 'backup-folder.js', 'master-prompt.txt', 'business-profiles.js', 'refine-facts.js', 'route-finder.js', 'route-planner.js', 'planning-routes.json'].map(name => readFile(new URL(name, source), 'utf8'))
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
const planning = JSON.parse(planningText);
assert.match(planning.edition, /^\d+[.][\d.]+$/);
assert(planning.routes.length && planning.methods.length, 'Planning routes and writing methods must be present');
function checkRecords(rows, fields) {
  const names = fields.split(' ').sort();
  const used = new Set();
  for (const row of rows) {
    assert.deepEqual(Object.keys(row).sort(), names, 'Unexpected planning fields for ' + row.id);
    for (const name of names) assert(typeof row[name] === 'string' && row[name].trim(), 'Missing ' + name + ' in ' + row.id);
    assert(!used.has(row.id), 'Duplicate planning ID: ' + row.id);
    used.add(row.id);
  }
}
checkRecords(planning.methods, 'id method when approach example failure');
checkRecords(planning.routes, 'id lane name trigger reader action after evidence nearest disposition difference EN AR benchmark method');
const methods = new Set(planning.methods.flatMap(row => [row.id, row.method]));
for (const route of planning.routes) {
  assert(!ids.has(route.id), 'Planning ID overlaps the published catalog: ' + route.id);
  assert(ids.has(route.nearest), 'Unknown published neighbor for ' + route.id);
  assert(methods.has(route.method), 'Unknown writing method for ' + route.id);
  assert(['new candidate', 'extend', 'reuse'].includes(route.disposition), 'Unknown route plan for ' + route.id);
  const benchmark = new URL(route.benchmark);
  assert(benchmark.protocol === 'https:' && !benchmark.username && !benchmark.password, 'Invalid benchmark URL for ' + route.id);
}
const planningJson = JSON.stringify(planning).replace(/</g, '\\u003c');
const edition = masterPrompt.match(/^Edition ([\d.]+)\b/m)?.[1];
assert(edition, 'Master prompt must declare an edition');
const promptJson = JSON.stringify({version:edition, text:masterPrompt}).replace(/</g, '\\u003c');
const runModule = 'window.ET_MASTER_PROMPT = ' + promptJson + ';\n' + backupClient + '\nwindow.ET_PLANNING_DATA = ' + planningJson + ';\n' + planner + '\n' + runClient;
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
console.log('Built NASAQ Email Studio with ' + catalog.length + ' bilingual templates and ' + planning.routes.length + ' planning routes.');
