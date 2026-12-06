import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import test, {after} from 'node:test';
import {Miniflare} from 'miniflare';
import {deploymentConfig} from '../scripts/deployment-config.mjs';

const {workerPath, assetsPath} = await deploymentConfig();
const expected = await readFile(new URL('../public/ET/index.html', import.meta.url), 'utf8');
const mf = new Miniflare({
  modules: true,
  scriptPath: workerPath,
  modulesRules: [{type: 'ESModule', include: ['**/*.js', '**/*.mjs']}],
  compatibilityDate: '2026-05-15',
  compatibilityFlags: ['nodejs_compat'],
  assets: {
    directory: assetsPath,
    binding: 'ASSETS',
    routerConfig: {has_user_worker: true, invoke_user_worker_ahead_of_assets: true}
  }
});
after(() => mf.dispose());

const get = (path, method = 'GET') =>
  mf.dispatchFetch('https://nasaqfb.com' + path, {method, redirect: 'manual'});

test('the exact email studio URL and its slash alias serve the assembled static tool', async () => {
  for (const path of ['/ET', '/ET/', '/ET?entry=bookmark']) {
    const page = await get(path);
    assert.equal(page.status, 200, path);
    assert.match(page.headers.get('content-type') || '', /text\/html/i);
    assert.equal(await page.text(), expected);
    const head = await get(path, 'HEAD');
    assert.equal(head.status, 200);
    assert.equal(await head.text(), '');
  }
});

test('the studio page accepts read methods only', async () => {
  const response = await get('/ET', 'POST');
  assert.equal(response.status, 405);
  assert.equal(response.headers.get('allow'), 'GET, HEAD');
});

test('unconfigured hosted refinement is unavailable with a JSON explanation', async () => {
  for (const method of ['GET', 'POST']) {
    const response = await get('/ET/api/refine', method);
    assert.equal(response.status, 503);
    assert.match(response.headers.get('cache-control') || '', /no-store/);
    assert.equal(typeof (await response.json()).error, 'string');
  }
});

test('neighboring URLs do not resolve to the email studio', async () => {
  for (const path of ['/ETx', '/et', '/ET/missing']) {
    const response = await get(path);
    assert.notEqual(await response.text(), expected, path);
  }
});
