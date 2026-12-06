import assert from 'node:assert/strict';
import {execFile} from 'node:child_process';
import {mkdtemp, readFile, readdir, rm, writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {test} from 'node:test';
import {fileURLToPath} from 'node:url';
import {promisify} from 'node:util';

const execute = promisify(execFile);
const cli = fileURLToPath(new URL('../scripts/et-run.mjs', import.meta.url));
const master = new URL('../email-studio/master-prompt.txt', import.meta.url);
const runId = 'qa-bilingual';
async function run(...args) {
  const {stdout} = await execute(process.execPath, [cli, ...args]);
  return JSON.parse(stdout);
}
async function writeJson(dir, name, value) {
  const file = path.join(dir, name);
  await writeFile(file, JSON.stringify(value), 'utf8');
  return file;
}

test('CLI checkpoints pin the full prompt, survive a restore and remain immutable when retried', async t => {
  const root = await mkdtemp(path.join(tmpdir(), 'et-run-test-'));
  t.after(() => rm(root, {recursive:true, force:true}));
  const home = path.join(root, 'first');
  const moved = path.join(root, 'second');
  const initial = await run('start', home, runId, 'Site handover');
  const firstBytes = await readFile(initial.backup, 'utf8');
  const first = JSON.parse(firstBytes);
  assert.equal(first.prompt.text, await readFile(master, 'utf8'));
  const next = {
    eventId:'review-02', previousCheckpointId:initial.current.id, stage:1, status:'paused',
    substep:'Check the transmittal source', notes:'Compare the subject and the actual decision.',
    evidence:'Private source register row 4', nextAction:'Request the one outstanding attachment.',
  };
  const fields = await writeJson(root, 'step.json', next);
  const written = await run('record', home, runId, fields);
  assert.equal(written.checkpoints, 2);
  assert.equal(written.current.status, 'paused');
  assert.equal((await run('record', home, runId, fields)).backup, written.backup);
  assert.equal(await readFile(initial.backup, 'utf8'), firstBytes);
  const conflicts = await writeJson(root, 'changed.json', {...next, notes:'Different wording'});
  await assert.rejects(run('record', home, runId, conflicts));
  const resumed = await run('resume', home, runId);
  assert.equal(resumed.nextCommand, 'RESUME ET ' + runId);
  assert.deepEqual(resumed.current, written.current);
  const transferred = await run('import', moved, written.backup);
  assert.deepEqual(JSON.parse(await readFile(transferred.backup, 'utf8')), JSON.parse(await readFile(written.backup, 'utf8')));
  const before = await readdir(path.join(moved, runId));
  assert.equal(before.length, 2);
  assert.deepEqual((await run('import', moved, initial.backup)).current, written.current);
  assert.deepEqual((await run('import', moved, written.backup)).current, written.current);
  assert.deepEqual(await readdir(path.join(moved, runId)), before);
});
