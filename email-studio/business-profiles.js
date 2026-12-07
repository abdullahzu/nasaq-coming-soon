'use strict';
window.ET_PROFILES = (() => {
  const prefix = 'nasaq.et.business-profile.v1.';
  const selectedKey = 'nasaq.et.selected-profile.v1';
  const schema = 'nasaq.et.business-profile';
  const languages = ['en', 'ar'];
  const safeId = value => typeof value === 'string' && /^[a-zA-Z0-9][a-zA-Z0-9._-]{0,99}$/.test(value);
  const newId = () => 'profile-' + (globalThis.crypto?.randomUUID?.() || Date.now().toString(36) + '-' + Math.random().toString(36).slice(2));
  function readText(text, limit) {
    if (typeof text !== 'string' || text.length > limit) throw Error('A profile field is missing or too long.');
    return text.trim();
  }
  function readPair(value, limit) {
    if (!value || typeof value !== 'object' || Array.isArray(value)) throw Error('Expected English and Arabic fields.');
    return Object.fromEntries(languages.map(lang => [lang, readText(value[lang], limit)]));
  }
  function normalize(value) {
    if (!value || !safeId(value.id)) throw Error('Invalid business profile ID.');
    const name = readText(value.name, 120);
    if (!name) throw Error('Enter a business name.');
    const signatures = readPair(value.signatures, 1200);
    if (!value.terms || typeof value.terms !== 'object' || Array.isArray(value.terms)) throw Error('Invalid scenario wording.');
    const ids = Object.keys(value.terms).sort();
    if (ids.length > 1500) throw Error('Too many scenarios in this profile.');
    const terms = Object.create(null);
    for (const id of ids) {
      if (!safeId(id)) throw Error('Invalid scenario ID.');
      const pair = readPair(value.terms[id], 2400);
      if (pair.en || pair.ar) terms[id] = pair;
    }
    return {id:value.id, name, signatures, terms};
  }
  const equalSettings = (left, right) => left.name === right.name &&
    JSON.stringify(left.signatures) === JSON.stringify(right.signatures) &&
    JSON.stringify(left.terms) === JSON.stringify(right.terms);
  function records() {
    const list = [];
    for (let i=0; i<localStorage.length; i++) {
      const key = localStorage.key(i);
      if (!key?.startsWith(prefix)) continue;
      try {
        const data = JSON.parse(localStorage.getItem(key));
        const profile = normalize(data.profile);
        if (key === prefix + profile.id) list.push({profile, origin:safeId(data.origin) ? data.origin : null});
      } catch { /* Leave malformed or unsupported records untouched. */ }
    }
    return list.sort((a,b) => a.profile.name.localeCompare(b.profile.name) || a.profile.id.localeCompare(b.profile.id));
  }
  function write(profile, origin = null) {
    localStorage.setItem(prefix + profile.id, JSON.stringify({profile, origin}));
  }
  function locked(operation) {
    // A single lock covers finding an existing import fork and creating it.
    return navigator.locks ? navigator.locks.request('nasaq.et.profile-writes.v1', operation) : Promise.resolve().then(operation);
  }
  function requiredId() {
    let id;
    do { id = newId(); } while (localStorage.getItem(prefix + id) !== null);
    return id;
  }
  const blank = () => ({en:'', ar:''});
  function mount(host, {getTemplates, getScenarioId, onChange}) {
    host.innerHTML = `
      <div class="panel">
        <label class="form-label">Business profile<select id="business-profile"></select></label>
        <div class="draft-actions" style="margin-top:8px"><button class="tiny" type="button" id="profile-new">New profile</button><button class="tiny" type="button" id="profile-edit">Edit profile</button><button class="tiny" type="button" id="profile-export">Export profile</button><button class="tiny" type="button" id="profile-import-open">Import profile</button></div>
        <input type="file" id="profile-import" hidden accept=".json,application/json">
        <p class="smalltext" id="profile-status" role="status" aria-live="polite"></p>
      </div>
      <dialog id="profile-dialog" aria-labelledby="profile-heading"><form id="profile-form">
        <div class="dialoghead"><h2 id="profile-heading">Business profile</h2><button class="tiny" type="button" id="profile-cancel">Cancel</button></div>
        <div class="dialogbody">
          <label class="form-label">Business name<input id="profile-name" dir="auto" maxlength="120" required placeholder="Example: Cedar Espresso"></label>
          <div class="pair">
            <label class="form-label">English signature<textarea id="profile-signature-en" rows="3" maxlength="1200" dir="ltr" lang="en" placeholder="Name, role and business"></textarea></label>
            <label class="form-label">Arabic signature<textarea id="profile-signature-ar" rows="3" maxlength="1200" dir="rtl" lang="ar" placeholder="الاسم والمسمّى الوظيفي واسم المنشأة"></textarea></label>
          </div>
          <label class="form-label">Scenario for saved wording<select id="profile-scenario"></select></label>
          <div class="pair">
            <label class="form-label">Approved wording in English<textarea id="profile-terms-en" lang="en" dir="ltr" rows="3" maxlength="2400" placeholder="Optional wording for this scenario"></textarea></label>
            <label class="form-label">Approved wording in Arabic<textarea id="profile-terms-ar" lang="ar" dir="rtl" rows="3" maxlength="2400" placeholder="صياغة اختيارية لهذا السيناريو"></textarea></label>
          </div>
          <p class="smalltext">Saved wording applies to the selected scenario. Profiles and their drafts stay in this browser. An exported profile contains its settings only.</p>
          <p id="profile-error" class="note" role="alert" hidden></p>
        </div>
        <div class="dialogfoot"><button id="profile-save" class="primary" style="margin-left:auto" type="submit">Save profile</button></div>
      </form></dialog>`;
    const el = id => host.querySelector('#' + id);
    const select = el('business-profile'), dialog = el('profile-dialog'), scenario = el('profile-scenario');
    const notice = text => { el('profile-status').textContent = text; };
    const error = text => { el('profile-error').textContent = text; el('profile-error').hidden = !text; };
    let active = null, editing = null, pendingTerms = null, termKey = '';
    function renderPicker(list, id) {
      const choices = [new Option('No business profile','')];
      for (const rec of list) {
        const label = rec.profile.name + (rec.origin ? ' (imported copy)' : '');
        choices.push(new Option(label, rec.profile.id));
      }
      select.replaceChildren(...choices);
      select.value = id || '';
      el('profile-edit').disabled = !active;
      el('profile-export').disabled = !active;
    }
    function activate(id, remember = true, notify = true) {
      const previous = active;
      const list = records();
      const next = list.find(rec => rec.profile.id === id)?.profile || null;
      if (remember) localStorage.setItem(selectedKey, next?.id || '');
      active = next;
      renderPicker(list, active?.id);
      if (notify && onChange) {
        if (previous?.id !== active?.id) onChange(active,previous,'switch');
        else if (active && previous && !equalSettings(active,previous)) onChange(active,previous,'edit');
      }
    }
    function refresh() {
      try { activate(active?.id, false); }
      catch { notice('Profile storage is unavailable in this browser.'); }
    }
    try { activate(localStorage.getItem(selectedKey), false, false); }
    catch { renderPicker([], ''); notice('Profile storage is unavailable in this browser.'); }
    function selectProfile(id) {
      try { activate(id); }
      catch { select.value = active?.id || ''; notice('This browser could not change the saved profile.'); }
    }
    select.addEventListener('change', () => { notice(''); selectProfile(select.value); });
    function loadTerms() {
      termKey = scenario.value;
      for (const lang of languages) {
        const input = el('profile-terms-' + lang);
        input.value = pendingTerms[termKey]?.[lang] || '';
        input.disabled = !termKey;
      }
    }
    function collectTerms() {
      if (!termKey) return;
      const terms = Object.fromEntries(languages.map(lang => [lang, el('profile-terms-' + lang).value.trim()]));
      if (terms.en || terms.ar) pendingTerms[termKey] = terms;
      else delete pendingTerms[termKey];
    }
    function open(profile) {
      editing = profile;
      pendingTerms = Object.assign(Object.create(null), profile?.terms);
      el('profile-name').value = profile?.name || '';
      for (const lang of languages) el('profile-signature-' + lang).value = profile?.signatures[lang] || '';
      const titles = new Map(getTemplates().map(t => [t.id, t.title]));
      for (const id of Object.keys(pendingTerms)) if (!titles.has(id)) titles.set(id, id);
      const options = [...titles].sort((a,b) => a[1].localeCompare(b[1])).map(([id,label]) => new Option(label,id));
      scenario.replaceChildren(new Option('Choose a scenario',''), ...options);
      scenario.value = titles.has(getScenarioId?.()) ? getScenarioId() : '';
      loadTerms();
      error('');
      el('profile-heading').textContent = profile ? 'Edit business profile' : 'New business profile';
      dialog.showModal();
      el('profile-name').focus();
    }
    scenario.addEventListener('change', () => { collectTerms(); loadTerms(); });
    el('profile-new').onclick = () => open(null);
    el('profile-edit').onclick = () => { if (active) open(active); };
    el('profile-cancel').onclick = () => dialog.close();
    el('profile-form').onsubmit = async event => {
      event.preventDefault();
      const save = el('profile-save');
      if (save.disabled) return;
      save.disabled = true;
      try {
        collectTerms();
        const id = await locked(() => {
          const saved = editing && records().find(record => record.profile.id === editing.id);
          if (editing && (!saved || !equalSettings(saved.profile,editing))) throw Error('This profile changed in another tab. Reopen it to edit the latest version.');
          const profile = normalize({id:editing?.id || requiredId(),name:el('profile-name').value,
            signatures:Object.fromEntries(languages.map(lang => [lang, el('profile-signature-' + lang).value])),terms:pendingTerms});
          write(profile,saved?.origin);
          return profile.id;
        });
        activate(id);
        dialog.close(); notice('Profile saved in this browser.');
      } catch (err) { error(err.message || 'This browser could not save the profile.'); }
      finally { save.disabled = false; }
    };
    el('profile-export').onclick = () => {
      if (!active) return;
      const backup = {schema,schemaVersion:1,profile:active};
      const blob = new Blob([JSON.stringify(backup,null,2)+'\n'],{type:'application/json'});
      const url = URL.createObjectURL(blob), a = document.createElement('a');
      a.href = url; a.download = 'NASAQ-'+active.id+'.json'; document.body.append(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url),1500);
      notice('Exported the selected profile settings.');
    };
    el('profile-import-open').onclick = () => el('profile-import').click();
    el('profile-import').onchange = async event => {
      const input = event.currentTarget, file = input.files[0];
      if (!file) return;
      try {
        if (file.size > 8 * 1024 * 1024) throw Error('The profile file exceeds 8 MB.');
        const backup = JSON.parse(await file.text());
        if (backup?.schema !== schema || backup.schemaVersion !== 1) throw Error('Choose a supported Email Studio business profile backup.');
        const incoming = normalize(backup.profile);
        const result = await locked(() => {
          const list = records();
          const same = list.find(record => (record.profile.id === incoming.id || record.origin === incoming.id) && equalSettings(record.profile,incoming));
          if (same) return {id:same.profile.id, message:'This profile is already saved.'};
          if (localStorage.getItem(prefix + incoming.id) !== null) {
            const copy = {...incoming, id:requiredId()};
            write(copy,incoming.id);
            return {id:copy.id, message:'The existing profile differs. Imported the settings as a separate copy.'};
          }
          write(incoming);
          return {id:incoming.id, message:'Profile imported.'};
        });
        activate(result.id); notice(result.message);
      } catch (err) { notice(err instanceof SyntaxError ? 'Choose a valid JSON profile backup.' : err.message || 'Could not import this profile.'); }
      finally { input.value=''; }
    };
    window.addEventListener('storage', event => {
      if (event.key === null || event.key.startsWith(prefix)) refresh();
    });
    return {active:() => active, current:() => active, select:selectProfile,refresh,refreshScenario:refresh};
  }
  return Object.freeze({mount});
})();
