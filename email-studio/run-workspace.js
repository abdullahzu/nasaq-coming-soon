// Personal build runs. The only network-capable parts of Email Studio are outside this module.
(() => {
  const root = document.getElementById('run-workspace');
  if (!root) return;

  const stages = [
    ['Audit sources', 'Record the sources, access gaps and verified correspondence patterns.'],
    ['Map topics', 'Map real situations to recipients, decisions and writing models.'],
    ['Author the library', 'Write and review a batch of original English and Arabic templates.'],
    ['Customize for a business', 'Verify business-specific terminology, signatures and reusable fields.'],
    ['Build the web composer', 'Check the template and custom-topic paths on desktop and mobile.'],
    ['Refine with AI', 'Compare revisions against the writer’s facts and verify the fallback.'],
    ['Test quality', 'Record scenario results, language checks and outstanding defects.'],
    ['Release and grow', 'Verify the live release and record the next improvement batch.']
  ];
  const schema = 'nasaq.et.run';
  const localKey = 'nasaq.et.last-run.v1';
  const limits = {substep:240, notes:8000, evidence:8000, nextAction:1000};
  const lockFields = Object.keys(limits);
  const uid = () => crypto.randomUUID?.() || Array.from(crypto.getRandomValues(new Uint32Array(4)), v => v.toString(16).padStart(8,'0')).join('-');
  const now = () => new Date().toISOString();
  const head = r => r.checkpoints[r.checkpoints.length - 1];
  const command = r => 'RESUME ET ' + r.runId;
  const byId = id => root.querySelector('#run-' + id);
  const lastKey = () => { try { return localStorage.getItem(localKey); } catch { return null; } };
  const recoverKey = id => 'nasaq.et.pending.v1.' + id;
  const getRecovery = id => { try { return JSON.parse(localStorage.getItem(recoverKey(id))); } catch { return null; } };
  const storeValue = (key, value) => { try { if (value === null) localStorage.removeItem(key); else localStorage.setItem(key, value); } catch { /* IndexedDB remains independent. */ } };
  const notice = value => { byId('notice').textContent = value; };
  const formatDate = value => new Date(value).toLocaleString(undefined, {dateStyle:'medium', timeStyle:'short'});
  const element = (tag, text, className) => { const e = document.createElement(tag); if (text !== undefined) e.textContent = text; if (className) e.className = className; return e; };
  const option = (text, value) => { const e = element('option', text); e.value = value; return e; };

  root.innerHTML = `
    <style>
      #run-workspace .rw-toolbar,#run-workspace .rw-actions{display:flex;align-items:end;gap:9px;flex-wrap:wrap}
      #run-workspace .rw-toolbar{padding:18px 20px;border:1px solid var(--border);border-radius:10px;background:var(--surface)}
      #run-workspace .rw-toolbar label{min-width:160px;flex:1}
      #run-workspace label.rw-field{display:grid;gap:5px;font-weight:600;font-size:14px}
      #run-workspace .rw-grid{display:grid;grid-template-columns:minmax(205px,.55fr) minmax(300px,1.45fr);gap:18px;margin:18px 0}
      #run-workspace .rw-list{padding:0;list-style:none;margin:0}
      #run-workspace .rw-list li{padding:9px 0;border-bottom:1px solid var(--border);display:flex;justify-content:space-between;align-items:center;gap:8px;font-size:14px}
      #run-workspace .rw-list li:last-child{border:0}
      #run-workspace .rw-list li[aria-current]{color:var(--green);font-weight:700}
      #run-workspace .rw-list small{font-size:12px;color:var(--soft)}
      #run-workspace .rw-side,#run-workspace .rw-main{padding:18px 21px}
      #run-workspace .rw-main>*,#run-workspace .rw-side>p{margin-bottom:13px}
      #run-workspace .rw-main h2,#run-workspace .rw-side h2{font-size:25px}
      #run-workspace .rw-main textarea{min-height:64px}
      #run-workspace .rw-history{word-break:break-word;margin:10px 0 0;padding-left:22px}
      #run-workspace .rw-history li{margin-bottom:8px}
      #run-workspace .rw-history summary,#run-workspace details>summary{cursor:pointer}
      #run-workspace .rw-history dd{white-space:pre-wrap}
      #run-workspace .rw-choice{display:flex;gap:7px;align-items:flex-start;font-size:13px;margin:12px 0;color:var(--soft)}
      #run-workspace .rw-choice input{width:auto;margin-top:4px}
      #run-workspace #run-notice{min-height:1.5em;margin:10px 0;color:var(--green)}
      #run-workspace .rw-backup{border-top:1px solid var(--border);padding-top:15px}
      #run-workspace .rw-import{position:relative;display:inline-flex;border:1px solid var(--border);background:var(--surface);border-radius:7px;padding:9px 14px;align-items:center;font-weight:610;overflow:hidden;cursor:pointer}
      #run-workspace .rw-import input{position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:pointer}
      #run-workspace .rw-import:focus-within{outline:3px solid #50839a;outline-offset:2px}
      #run-workspace .rw-help{color:var(--soft);font-size:14px}
      #run-workspace #run-start-panel{margin:14px 0}
      #run-workspace #run-start-panel>summary{font-weight:600}
      #run-workspace #run-start-panel .rw-toolbar{margin-top:9px}
      @media(max-width:730px){#run-workspace .rw-grid{grid-template-columns:1fr}#run-workspace .rw-side{order:2}#run-workspace .rw-toolbar label{min-width:min(100%,180px)}}
    </style>
    <div class="hero"><div><h1>Build runs</h1><p>Track a staged build with its master prompt, evidence and next action.</p></div></div>
    <div class="rw-toolbar"><label class="rw-field">Saved runs<select id="run-picker"><option>Loading…</option></select></label>
    <label class="rw-import">Import backup<input id="run-import" aria-label="Import backup" type="file" accept=".json,application/json"></label>
      <button id="run-prompt" type="button">Download master prompt</button></div>
    <p class="rw-help" id="run-release"></p>
    <details id="run-route-planner"></details>
    <details id="run-start-panel"><summary>Start a new run</summary><form id="run-start-form" class="rw-toolbar">
      <label class="rw-field">Run name<input id="run-name" maxlength="150" required placeholder="Distributor and service emails"></label>
      <label class="rw-field">Starting stage<select id="run-start-stage"></select></label>
      <button type="submit" id="run-start" class="primary">Start run</button></form></details>
    <p id="run-notice" role="status" aria-live="polite"></p>
    <div class="rw-grid">
      <aside class="card rw-side"><h2>Build stages</h2><ol id="run-stages" class="rw-list"></ol></aside>
      <div class="card rw-main">
        <div id="run-empty"><h2>Start or restore a run</h2><p class="rw-help">A new run uses the current master prompt. Import a JSON backup to continue with its original prompt and checkpoint.</p></div>
        <section id="run-current" hidden>
          <h2 id="run-cursor"></h2><p id="run-stage-help" class="rw-help"></p>
          <label class="rw-field">Current substep<input id="run-substep" maxlength="240" placeholder="What are you working on?"></label>
          <label class="rw-field">Work notes<textarea id="run-notes" maxlength="8000" rows="2" placeholder="Decisions, work in progress or blockers"></textarea></label>
          <label class="rw-field">Evidence and file references<textarea id="run-evidence" maxlength="8000" rows="2" placeholder="Verified result, file path or release link"></textarea></label>
          <label class="rw-field">Exact next action<input id="run-next" maxlength="1000" placeholder="The first thing to do when you resume"></label>
          <div class="rw-actions"><button id="run-save">Save checkpoint</button><button id="run-pause">Pause run</button><button id="run-advance" class="primary">Complete stage</button></div>
          <p id="run-saved" class="rw-help"></p>
          <details><summary>Checkpoint history</summary><ol id="run-history" class="rw-history"></ol></details>
        </section>
        <section class="rw-backup"><h3>Run backups</h3>
          <p class="rw-help">Saved runs stay in this browser. Download the JSON for another device or chat. It includes the full prompt, checkpoint history and file references. Keep referenced working files with the backup.</p>
          <label class="rw-choice"><input type="checkbox" id="run-auto-download" checked>Download a backup when starting, pausing or completing a stage</label>
          <div class="rw-actions"><button id="run-download" disabled>Download backup</button><button id="run-copy" disabled>Copy resume command</button></div>
          <div id="et-folder-backup"></div>
        </section>
      </div>
    </div>`;
  window.ET_ROUTE_PLANNER.mount(byId('route-planner'), window.ET_CATALOG, window.ET_PLANNING_DATA);
  root.querySelectorAll('#run-current > *').forEach(e => { e.style.marginBottom = '12px'; });
  byId('start-stage').replaceChildren(...stages.map(([name], i) => option((i + 1) + '. ' + name, i + 1)));

  const inputs = {substep:byId('substep'), notes:byId('notes'), evidence:byId('evidence'), nextAction:byId('next')};
  const records = new Map();
  let current = null, timer, db;
  const edited = () => Object.fromEntries(lockFields.map(k => [k, inputs[k].value]));
  const asFields = checkpoint => Object.fromEntries(lockFields.map(k => [k, checkpoint[k]]));
  const sameFields = (a,b) => lockFields.every(k => a[k] === b[k]);
  const cp = (stage, status = 'active', values = {}) => ({id:uid(), at:now(), stage, substep:'', status, notes:'', evidence:'', nextAction:'', ...values});
  const lastSeen = r => head(r).at;
  const safeId = text => typeof text === 'string' && text !== '.' && text !== '..' && /^[A-Za-z0-9_.-]{1,100}$/.test(text);
  const timeOK = value => typeof value === 'string' && /^\d{4}-\d\d-\d\dT/.test(value) && Number.isFinite(Date.parse(value));
  const textOK = (value, n) => typeof value === 'string' && value.length <= n;
  function assert(ok, message) { if (!ok) throw Error(message); }

  function validated(value) {
    assert(value?.schema === schema && value.schemaVersion === 1, 'Choose a NASAQ run backup in format 1.');
    assert(safeId(value.runId) && textOK(value.runName,150) && value.runName.trim() && timeOK(value.createdAt), 'Invalid run identity or creation date.');
    assert(textOK(value.prompt?.version,80) && value.prompt.version.trim() && textOK(value.prompt.text,200000) && value.prompt.text.trim(), 'The full versioned prompt is missing or invalid.');
    assert(Array.isArray(value.checkpoints) && value.checkpoints.length, 'The backup has no checkpoints.');
    const ids = new Set();
    const checkpoints = value.checkpoints.map(c => {
      assert(c && safeId(c.id) && !ids.has(c.id) && timeOK(c.at), 'A checkpoint identifier or timestamp is invalid.');
      ids.add(c.id);
      assert(Number.isInteger(c.stage) && c.stage >= 1 && c.stage <= 8 && ['active','paused','complete'].includes(c.status), 'The saved stage or status is invalid.');
      for (const key of lockFields) assert(textOK(c[key], limits[key]), 'Invalid checkpoint field: ' + key);
      return {id:c.id, at:c.at, stage:c.stage, substep:c.substep, status:c.status, notes:c.notes, evidence:c.evidence, nextAction:c.nextAction};
    });
    assert(value.nextCommand === command(value), 'The resume command does not match this run.');
    const result = {schema,schemaVersion:1,runId:value.runId,runName:value.runName,createdAt:value.createdAt,
      prompt:{version:value.prompt.version,text:value.prompt.text},checkpoints,nextCommand:command(value)};
    if (safeId(value.forkedFrom)) {
      result.forkedFrom = value.forkedFrom;
      if (textOK(value.forkedFromName,150) && value.forkedFromName.trim()) result.forkedFromName = value.forkedFromName;
    }
    return result;
  }
  function prefix(a,b) {
    return a.length <= b.length && a.every((entry,i) => {
      const other = b[i];
      return entry.id === other.id && entry.at === other.at && entry.stage === other.stage &&
        entry.status === other.status && sameFields(entry, other);
    });
  }
  function sameOrigin(a,b) {
    return a.createdAt === b.createdAt && a.prompt.version === b.prompt.version && a.prompt.text === b.prompt.text;
  }
  function mergeHistory(stored,incoming) {
    if (prefix(incoming.checkpoints,stored.checkpoints))
      return {value:stored, skip:true, note:'Opened the latest saved checkpoint.'};
    if (prefix(stored.checkpoints,incoming.checkpoints))
      return {value:{...stored, checkpoints:incoming.checkpoints}};
    return null;
  }
  const recoveredName = name => name.slice(0,137) + ' (recovered)';
  function resolveBranch(stored,incoming,savedRuns) {
    let branch = null;
    for (const other of savedRuns) {
      if (other.forkedFrom !== incoming.runId || !sameOrigin(other,incoming)) continue;
      // Earlier backups retained the recovered display name only. A truncated name
      // cannot identify the original with certainty.
      const sameName = other.forkedFromName !== undefined ? other.forkedFromName === incoming.runName :
        incoming.runName.length < 137 && other.runName === recoveredName(incoming.runName);
      if (!sameName || (branch && other.checkpoints.length <= branch.checkpoints.length)) continue;
      if (prefix(incoming.checkpoints,other.checkpoints) || prefix(other.checkpoints,incoming.checkpoints)) branch = other;
    }
    if (branch) {
      const result = mergeHistory(branch,incoming);
      return {...result, previous:stored, note:result.skip ?
        'Opened the recovered run at its latest saved checkpoint.' : 'Updated the existing recovered run.'};
    }
    if (!stored) return {value:incoming};
    const runId = uid();
    const fork = {...incoming, runId, runName:recoveredName(incoming.runName),
      forkedFrom:incoming.runId, forkedFromName:incoming.runName};
    fork.nextCommand = command(fork);
    return {value:fork, previous:stored, note:'This history differs from the saved run. Both copies are available in Saved runs.'};
  }
  function directMatch(stored,incoming,importing) {
    if (!stored) return importing ? null : {value:incoming};
    return stored.runName === incoming.runName && sameOrigin(stored,incoming) ? mergeHistory(stored,incoming) : null;
  }

  function openDatabase() {
    return new Promise((resolve,reject) => {
      const req = indexedDB.open('nasaq-email-studio-runs',1);
      req.onupgradeneeded = () => req.result.createObjectStore('runs',{keyPath:'runId'});
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
      req.onblocked = () => reject(Error('Browser storage is blocked.'));
    });
  }
  function allSaved() {
    return new Promise((resolve,reject) => {
      const request = db.transaction('runs').objectStore('runs').getAll();
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }
  async function persist(incoming,importing = false) {
    let outcome;
    if (!db) {
      const stored = records.get(incoming.runId);
      outcome = directMatch(stored,incoming,importing) || resolveBranch(stored,incoming,records.values());
    } else {
      outcome = await new Promise((resolve,reject) => {
        const tx = db.transaction('runs','readwrite');
        const store = tx.objectStore('runs');
        const read = store.get(incoming.runId);
        let result;
        read.onsuccess = () => {
          const stored = read.result;
          result = directMatch(stored,incoming,importing);
          if (result) {
            if (!result.skip) store.put(result.value);
            return;
          }
          // Search and save in one transaction so simultaneous imports reuse the same branch.
          const branches = store.getAll();
          branches.onsuccess = () => {
            result = resolveBranch(stored,incoming,branches.result);
            if (!result.skip) store.put(result.value);
          };
        };
        tx.oncomplete = () => resolve(result);
        tx.onabort = () => reject(tx.error || Error('Unable to save run.'));
      });
    }
    if (outcome.previous) records.set(outcome.previous.runId,outcome.previous);
    records.set(outcome.value.runId,outcome.value);
    current = outcome.value;
    storeValue(localKey,current.runId);
    if (!outcome.skip) {
      try { Promise.resolve(window.ET_FOLDER_BACKUP?.save?.(current)).catch(() => {}); } catch { /* Folder module reports its own status. */ }
    }
    return outcome.note || '';
  }
  function pickup(run) {
    current = run || null;
    if (!current) return;
    storeValue(localKey,current.runId);
    const c = head(current);
    for (const key of lockFields) inputs[key].value = c[key];
    // A pending edit survives an immediate reload before the debounced IDB checkpoint commits.
    const pending = getRecovery(current.runId);
    if (c.status === 'active' && pending?.base === c.id && lockFields.every(k => textOK(pending.fields?.[k],limits[k]))) {
      for (const key of lockFields) inputs[key].value = pending.fields[key];
      schedule();
    }
  }
  function printHistory() {
    const list = byId('history');
    list.replaceChildren();
    for (const c of [...current.checkpoints].reverse()) {
      const li = element('li'), details = element('details'), dl = element('dl');
      details.append(element('summary','Stage ' + c.stage + ' · ' + c.status + ' · ' + formatDate(c.at)));
      for (const [key,label] of [['substep','Substep'],['notes','Notes'],['evidence','Evidence'],['nextAction','Next action']]) {
        if (c[key]) dl.append(element('dt',label),element('dd',c[key]));
      }
      details.append(dl); li.append(details); list.append(li);
    }
  }
  function draw() {
    const list = [...records.values()].sort((a,b) => lastSeen(b).localeCompare(lastSeen(a)));
    const picker = byId('picker');
    picker.replaceChildren(...(list.length ? list.map(r => option(r.runName + ' · Stage ' + head(r).stage + ' · ' + head(r).status,r.runId)) : [option('No saved runs','')]));
    picker.disabled = !list.length;
    if (current) picker.value = current.runId;
    const version = (current?.prompt || window.ET_MASTER_PROMPT).version;
    byId('prompt').title = 'Download ' + (current ? 'the selected run’s pinned' : 'the current website') + ' master prompt, edition ' + version;
    byId('release').textContent = 'Website release: ' + window.ET_CATALOG.length + ' templates · Prompt ' + window.ET_MASTER_PROMPT.version +
      (current ? ' · Selected run uses prompt ' + version : '');
    byId('empty').hidden = Boolean(current); byId('current').hidden = !current;
    byId('download').disabled = byId('copy').disabled = !current;
    const c = current && head(current);
    byId('stages').replaceChildren(...stages.map(([title],i) => {
      const li = element('li');
      const done = current?.checkpoints.some(entry => entry.stage === i+1 && entry.status === 'complete');
      let status = done ? 'Complete' : 'Upcoming';
      if (c && c.stage === i+1 && c.status !== 'complete') { status = c.status === 'paused' ? 'Paused' : 'Active'; li.setAttribute('aria-current','step'); }
      else if (c && c.stage > i+1 && !done) status = 'Unrecorded';
      li.append(element('span',(i+1) + '. ' + title),element('small',status)); return li;
    }));
    if (!current) return;
    byId('cursor').textContent = 'Stage ' + c.stage + ' · ' + stages[c.stage-1][0];
    byId('stage-help').textContent = stages[c.stage-1][1];
    byId('saved').textContent = (db ? 'Saved in this browser' : 'Temporary session only · download a backup') +
      ' · ' + formatDate(c.at) + ' · Prompt ' + current.prompt.version + ' · ' + c.status;
    byId('pause').textContent = c.status === 'paused' ? 'Resume run' : 'Pause run';
    byId('pause').disabled = c.status === 'complete';
    byId('advance').textContent = c.stage === 8 ? 'Complete run' : c.status === 'complete' ? 'Continue to next stage' : 'Complete stage';
    byId('save').disabled = c.status !== 'active';
    byId('advance').disabled = c.status === 'paused' || c.status === 'complete' && c.stage === 8;
    for (const input of Object.values(inputs)) input.readOnly = c.status !== 'active';
    if (byId('history').parentElement.open) printHistory();
  }

  let queue = Promise.resolve();
  function act(task) {
    queue = queue.then(task).catch(err => { notice(err.message || 'Could not save. Download a backup and try again.'); });
    return queue;
  }
  function schedule() {
    clearTimeout(timer);
    const mid = current?.runId;
    timer = setTimeout(() => act(() => current?.runId === mid && snapshot('auto')),650);
  }
  function downloadFile(text, mime, filename) {
    const a = document.createElement('a');
    const url = URL.createObjectURL(new Blob([text],{type:mime}));
    a.href = url; a.download = filename;
    a.click(); setTimeout(() => URL.revokeObjectURL(url),30000);
  }
  function download(r) {
    const c = head(r);
    downloadFile(JSON.stringify(r,null,2) + '\n','application/json','ET_' + r.runId + '_S' + c.stage + '_' + c.id + '.json');
  }
  byId('prompt').addEventListener('click',() => {
    const prompt = current?.prompt || window.ET_MASTER_PROMPT;
    const filenameVersion = prompt.version.replace(/[^A-Za-z0-9.-]+/g,'-');
    downloadFile(prompt.text,'text/plain;charset=utf-8','NASAQ_ET_Master_Prompt_v' + filenameVersion + '.txt');
    notice('Downloaded ' + (current ? 'the selected run’s pinned' : 'the current website') + ' master prompt, edition ' + prompt.version + '.');
  });
  async function snapshot(action) {
    clearTimeout(timer);
    if (!current) return;
    const r = current, c = head(r), fields = edited();
    const active = c.status === 'active';
    const changed = active && !sameFields(fields,c);
    let append = [];
    if (action === 'pause' && c.status !== 'complete') {
      if (active && !fields.nextAction.trim()) { inputs.nextAction.focus(); throw Error('Enter the exact next action before pausing.'); }
      append = [cp(c.stage,active ? 'paused' : 'active',active ? fields : asFields(c))];
    } else if (action === 'advance' && active) {
      if (!fields.evidence.trim()) { inputs.evidence.focus(); throw Error('Add completion evidence or a file reference for this stage.'); }
      append.push(cp(c.stage,'complete',fields));
      if (c.stage < 8) append.push(cp(c.stage+1,'active',{substep:stages[c.stage][0],nextAction:fields.nextAction || stages[c.stage][1]}));
    } else if (action === 'advance' && c.status === 'complete' && c.stage < 8) {
      append = [cp(c.stage+1,'active',{substep:stages[c.stage][0],nextAction:c.nextAction || stages[c.stage][1]})];
    } else if (changed) append = [cp(c.stage,'active',fields)];
    if (!append.length) {
      if (action === 'save' && active) notice('This checkpoint is already saved.');
      return;
    }
    const note = await persist({...r,checkpoints:[...r.checkpoints,...append]});
    const fresh = current;
    const typedDuringSave = !sameFields(fields,edited());
    if (!typedDuringSave || action !== 'auto') {
      storeValue(recoverKey(r.runId),null);
      pickup(fresh);
    } else {
      storeValue(recoverKey(fresh.runId),JSON.stringify({base:head(fresh).id,fields:edited()}));
      schedule();
    }
    draw();
    if (action !== 'auto' || note) notice(note || (action === 'advance' ? 'Stage completion recorded.' : 'Checkpoint saved.'));
    if (byId('auto-download').checked && (action === 'advance' || action === 'pause' && active)) download(fresh);
  }
  for (const input of Object.values(inputs)) input.addEventListener('input',() => {
    if (!current || head(current).status !== 'active') return;
    storeValue(recoverKey(current.runId),JSON.stringify({base:head(current).id,fields:edited()}));
    schedule();
  });
  byId('history').parentElement.addEventListener('toggle',() => { if (current && byId('history').parentElement.open) printHistory(); });
  byId('start-form').addEventListener('submit',e => {
    e.preventDefault();
    act(async () => {
      await snapshot('auto');
      const runName = byId('name').value.trim();
      if (!runName) throw Error('Enter a run name.');
      const runId = uid(), stage = Number(byId('start-stage').value);
      const r = {schema,schemaVersion:1,runId,runName,createdAt:now(),prompt:{...window.ET_MASTER_PROMPT},
        checkpoints:[cp(stage,'active',{substep:stages[stage-1][0],nextAction:stages[stage-1][1]})],nextCommand:'RESUME ET ' + runId};
      await persist(validated(r)); pickup(current); draw();
      byId('name').value = ''; byId('start-panel').open = false;
      notice('Run started. Each checkpoint keeps this prompt version.');
      if (byId('auto-download').checked) download(current);
    });
  });
  byId('picker').addEventListener('change',e => {
    const id = e.target.value;
    act(async () => { await snapshot('auto'); pickup(records.get(id)); draw(); notice('Opened saved run.'); });
  });
  byId('save').addEventListener('click',() => act(() => snapshot('save')));
  byId('pause').addEventListener('click',() => act(() => snapshot('pause')));
  byId('advance').addEventListener('click',() => act(() => snapshot('advance')));
  byId('download').addEventListener('click',() => act(async () => {
    try { await snapshot('auto'); } catch (e) {
      // Preserve unsaved fields in a portable checkpoint if the device is out of storage.
      const c = head(current);
      const r = c.status === 'active' ? {...current,checkpoints:[...current.checkpoints,cp(c.stage,'active',edited())]} : current;
      download(r); notice('Downloaded a backup of your current work. Browser storage could not be updated.'); return;
    }
    download(current); notice('Backup downloaded. Attach it in another chat or import it on another device.');
  }));
  byId('copy').addEventListener('click',() => act(async () => {
    await snapshot('auto');
    const text = command(current);
    try { await navigator.clipboard.writeText(text); notice('Resume command copied. Attach the downloaded JSON in your next chat.'); }
    catch { notice(text + ' · Attach the downloaded JSON in your next chat.'); }
  }));
  byId('import').addEventListener('change',e => {
    const file = e.target.files[0]; e.target.value = '';
    if (!file) return;
    act(async () => {
      assert(file.size <= 100 * 1024 * 1024, 'This backup exceeds the 100 MB import limit.');
      let value; try { value = JSON.parse(await file.text()); } catch { throw Error('Choose a valid JSON backup.'); }
      const incoming = validated(value);
      await snapshot('auto');
      const note = await persist(incoming,true); pickup(current); draw();
      byId('start-panel').open = false;
      notice(note || 'Backup restored. Continue from the saved stage and substep.');
    });
  });
  root.querySelector('#run-start').disabled = true;
  act(async () => {
    try {
      db = await openDatabase();
      for (const raw of await allSaved()) { const r = validated(raw); records.set(r.runId,r); }
    } catch {
      notice('Browser storage is unavailable. Download a backup to keep your progress.');
    }
    pickup(records.get(lastKey()) || [...records.values()].sort((a,b) => lastSeen(b).localeCompare(lastSeen(a)))[0]);
    draw();
    byId('start-panel').open = !current; byId('start').disabled = false;
    window.ET_FOLDER_BACKUP?.mount?.(root.querySelector('#et-folder-backup'),() => current);
  });
})();
