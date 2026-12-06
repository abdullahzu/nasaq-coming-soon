import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {link, mkdir, open, readFile, readdir, unlink} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const repo = fileURLToPath(new URL('../', import.meta.url));
const fields = ['stage','substep','status','notes','evidence','nextAction'];
const idPattern = /^[A-Za-z0-9._-]{1,100}$/;
const usage = 'Use start <private-folder> <run-id> "Run name", record <private-folder> <run-id> <fields.json>, resume <private-folder> <run-id>, or import <private-folder> <backup.json>.';

function validId(value) {
  return typeof value === 'string' && idPattern.test(value) && value !== '.' && value !== '..';
}
function validString(value, max, required = true) {
  return typeof value === 'string' && value.length <= max && (!required || value.trim().length > 0);
}
function validTime(value) {
  return typeof value === 'string' && /^\d{4}-\d\d-\d\dT/.test(value) && Number.isFinite(Date.parse(value));
}
function validateCheckpoint(entry) {
  assert(validId(entry.id) && validTime(entry.at), 'Invalid checkpoint identity or time');
  assert(Number.isInteger(entry.stage) && entry.stage >= 1 && entry.stage <= 8, 'Choose a stage from 1 to 8');
  assert(['active','paused','complete'].includes(entry.status), 'Unknown status');
  assert(validString(entry.substep, 240, false) && validString(entry.nextAction, 1000, false), 'Check substep and next action');
  assert(validString(entry.notes, 8000, false) && validString(entry.evidence, 8000, false), 'Check notes and evidence');
}
function validate(run) {
  assert(run?.schema === 'nasaq.et.run' && run.schemaVersion === 1, 'Unsupported backup format');
  assert(validId(run.runId) && validString(run.runName, 150) && validTime(run.createdAt), 'Invalid run identity');
  assert(validString(run.prompt?.version, 80) && validString(run.prompt?.text, 200000), 'Exact prompt required');
  assert(run.nextCommand === 'RESUME ET ' + run.runId, 'Resume command does not match this run');
  assert(Array.isArray(run.checkpoints) && run.checkpoints.length, 'Missing checkpoint history');
  run.checkpoints.forEach(validateCheckpoint);
  assert.equal(new Set(run.checkpoints.map(x => x.id)).size, run.checkpoints.length, 'Duplicate checkpoint IDs');
  return run;
}
function directory(base, id) {
  assert(validId(id), 'Invalid run ID');
  const dest = path.resolve(base, id);
  assert(!dest.startsWith(repo) && dest !== repo.slice(0, -1), 'Choose a private folder outside the website checkout');
  return dest;
}
async function latest(dir) {
  let files;
  try { files = await readdir(dir); } catch (err) { if (err.code === 'ENOENT') return null; throw err; }
  const name = files.filter(x => /^checkpoint-\d{8}\.json$/.test(x)).sort().at(-1);
  return name ? {file:path.join(dir,name), run:validate(JSON.parse(await readFile(path.join(dir,name),'utf8')))} : null;
}
async function save(dir, run, ordinal = run.checkpoints.length) {
  validate(run);
  await mkdir(dir, {recursive:true, mode:0o700});
  const temp = path.join(dir, '.pending-' + randomUUID());
  const file = path.join(dir, 'checkpoint-' + String(ordinal).padStart(8,'0') + '.json');
  const fh = await open(temp, 'wx', 0o600);
  try {
    try { await fh.writeFile(JSON.stringify(run,null,2) + '\n'); await fh.sync(); } finally { await fh.close(); }
    // Publishing a complete file with an exclusive hard link leaves previous revisions intact.
    try { await link(temp,file); } catch (err) {
      if (err.code === 'EEXIST') throw Error('The run changed while writing. Resume it and reconcile this checkpoint.');
      throw err;
    }
  } finally { await unlink(temp).catch(() => {}); }
  return {file,run};
}
function report(record) {
  const {run,file} = record;
  console.log(JSON.stringify({runId:run.runId,promptVersion:run.prompt.version,
    checkpoints:run.checkpoints.length,current:run.checkpoints.at(-1),nextCommand:run.nextCommand,backup:file},null,2));
}
function sameCheckpoint(a,b) {
  return a.id === b.id && a.at === b.at && fields.every(k => a[k] === b[k]);
}
async function runMain() {
  const [command, base, target, arg] = process.argv.slice(2);
  assert(base && target && ['start','record','resume','import'].includes(command),usage);
  if (command === 'import') {
    const incoming = validate(JSON.parse(await readFile(target,'utf8')));
    const dir = directory(base,incoming.runId);
    const old = await latest(dir);
    if (old) {
      const prior = old.run;
      assert(prior.runName === incoming.runName && prior.createdAt === incoming.createdAt &&
        prior.prompt.version === incoming.prompt.version && prior.prompt.text === incoming.prompt.text, 'Run identity or prompt conflicts with this backup');
      const shared = Math.min(prior.checkpoints.length,incoming.checkpoints.length);
      assert(prior.checkpoints.slice(0,shared).every((c,i) => sameCheckpoint(c,incoming.checkpoints[i])), 'Run histories diverge. Import into another private folder to inspect the alternate history.');
      if (shared === incoming.checkpoints.length) return report(old);
    }
    // Append each missing revision in order, including when upgrading an existing run.
    let record = old;
    for (let i = old?.run.checkpoints.length ?? 0; i < incoming.checkpoints.length; i++) {
      record = await save(dir,{...incoming,checkpoints:incoming.checkpoints.slice(0,i+1)});
    }
    return report(record);
  }
  const dir = directory(base,target);
  const old = await latest(dir);
  if (command === 'start') {
    assert(validString(arg,150),usage);
    if (old) { assert.equal(old.run.runName,arg,'Run ID already used with a different name'); return report(old); }
    const text = await readFile(new URL('../email-studio/master-prompt.txt',import.meta.url),'utf8');
    const version = text.match(/^Edition (\S+)/m)?.[1];
    assert(version,'Master prompt edition missing');
    const createdAt = new Date().toISOString();
    const checkpoint = {id:randomUUID(),at:createdAt,stage:1,substep:'Confirm source inventory',status:'active',
      notes:'Run created with the current prompt.',evidence:'',nextAction:'Open the private source register and confirm the scope for this run.'};
    return report(await save(dir,{schema:'nasaq.et.run',schemaVersion:1,runId:target,runName:arg,createdAt,
      prompt:{version,text},checkpoints:[checkpoint],nextCommand:'RESUME ET '+target}));
  }
  assert(old,'No saved run with this ID in that folder');
  if (command === 'resume') return report(old);
  assert(arg,usage);
  const input = JSON.parse(await readFile(arg,'utf8'));
  const id = input.eventId ?? randomUUID();
  const entry = Object.fromEntries(fields.map(key => [key,input[key]]));
  Object.assign(entry,{id,at:new Date().toISOString()});
  validateCheckpoint(entry);
  const prior = old.run.checkpoints.at(-1), duplicate = old.run.checkpoints.find(item => item.id === id);
  if (duplicate) {
    assert(fields.every(k => duplicate[k] === entry[k]),'This event ID already has different content');
    return report(old);
  }
  if (fields.every(k => prior[k] === entry[k])) return report(old);
  assert(!input.previousCheckpointId || prior.id === input.previousCheckpointId,'The saved checkpoint has changed. Resume before writing.');
  assert(!(prior.status === 'complete' && prior.stage === 8),'Run completed. Start a new run to continue with a new goal.');
  if (entry.status === 'complete') assert(entry.evidence.trim(),'Enter completion evidence or a file reference.');
  if (entry.status === 'paused') assert(entry.nextAction.trim(),'Enter the exact next action before pausing.');
  const expectedStage = prior.stage + (prior.status === 'complete' ? 1 : 0);
  assert.equal(entry.stage,expectedStage,'Resume the current stage or complete it before advancing.');
  if (prior.status === 'paused') assert.equal(entry.status,'active','Resume this run before changing its stage status.');
  return report(await save(dir,{...old.run, checkpoints:[...old.run.checkpoints,entry]}));
}
runMain().catch(err => {console.error(err.message); process.exitCode=1;});
