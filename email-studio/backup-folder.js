// Optional local-folder backups for browsers with the File System Access API.
window.ET_FOLDER_BACKUP = (() => {
  let folder;
  let host;
  let currentRun = () => null;
  let message = '';
  let queue = Promise.resolve();
  let restoring;
  const supported = () => typeof window.showDirectoryPicker === 'function' && !!window.crypto?.subtle;

  // Persist only the folder handle. The browser still controls write permission.
  function storedHandle(operation, value) {
    return new Promise((resolve, reject) => {
      const open = indexedDB.open('nasaq-et-backup-folder', 1);
      open.onupgradeneeded = () => open.result.createObjectStore('settings');
      open.onerror = () => reject(open.error);
      open.onsuccess = () => {
        const db = open.result;
        const tx = db.transaction('settings', operation === 'read' ? 'readonly' : 'readwrite');
        const store = tx.objectStore('settings');
        const request = operation === 'read' ? store.get('folder') :
          operation === 'remove' ? store.delete('folder') : store.put(value, 'folder');
        tx.oncomplete = () => { db.close(); resolve(request.result); };
        tx.onabort = tx.onerror = () => { db.close(); reject(tx.error); };
      };
    });
  }
  function initialize() {
    if (!restoring) {
      restoring = (async () => {
        if (!supported()) return;
        try { folder = await storedHandle('read'); } catch { /* Browser storage can be restricted. */ }
        if (folder) {
          const allowed = await folder.queryPermission({mode:'readwrite'}).catch(() => 'prompt');
          message = allowed === 'granted' ? 'Connected to ' + folder.name + '.' :
            'Reconnect ' + folder.name + ' to continue folder backups.';
        }
      })();
    }
    return restoring;
  }
  function button(label, handler) {
    const el = document.createElement('button');
    el.type = 'button'; el.className = 'tiny'; el.textContent = label; el.onclick = handler;
    return el;
  }
  function render() {
    if (!host) return;
    const detail = document.createElement('p');
    detail.className = 'smalltext'; detail.setAttribute('role', 'status');
    detail.textContent = message || (supported() ?
      'Choose a folder for a versioned file after each saved checkpoint. You can select a Google Drive desktop sync folder.' :
      'Use Download backup to keep a portable copy in this browser.');
    host.replaceChildren(detail);
    if (!supported()) return;
    if (!folder) {
      host.append(button('Connect a backup folder', choose));
    } else {
      host.append(button('Reconnect or back up now', reconnect), button('Disconnect folder', disconnect));
    }
  }
  async function choose() {
    try {
      const picked = await window.showDirectoryPicker({id:'nasaq-et-run-backups',mode:'readwrite'});
      folder = picked;
      let remembered = true;
      try { await storedHandle('write', picked); } catch { remembered = false; }
      message = 'Connected to ' + picked.name + (remembered ? '.' : ' for this session.');
      render();
      if (currentRun()) await save(currentRun());
    } catch (error) {
      if (error.name !== 'AbortError') {
        message = 'Folder access was unavailable. Download a backup from this workspace.';
        render();
      }
    }
  }
  async function reconnect() {
    try {
      if (!folder || await folder.requestPermission({mode:'readwrite'}) !== 'granted') throw Error();
      message = 'Connected to ' + folder.name + '.'; render();
      if (currentRun()) await save(currentRun());
    } catch { message = 'Folder access was unavailable. Download a backup or reconnect.'; render(); }
  }
  async function disconnect() {
    folder = null;
    try { await storedHandle('remove'); message = 'Folder disconnected.'; }
    catch { message = 'Disconnected for this session. Browser settings control the saved permission.'; }
    render();
  }
  async function save(run) {
    if (!supported() || !run?.checkpoints?.length) return;
    // Serialize now so edits queued during slow writes keep their own exact bytes.
    const snapshot = JSON.stringify(run, null, 2) + '\n';
    const name = run.runId;
    const index = String(run.checkpoints.length).padStart(4, '0');
    if (!/^[a-zA-Z0-9._-]{1,100}$/.test(name)) return;
    await initialize();
    const target = folder;
    if (!target) return;
    queue = queue.then(async () => {
      if (target !== folder) return;
      if (await target.queryPermission({mode:'readwrite'}) !== 'granted') {
        message = 'Reconnect ' + target.name + ' to save a folder copy.'; render(); return;
      }
      const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(snapshot)));
      const fingerprint = Array.from(digest, byte => byte.toString(16).padStart(2, '0')).join('');
      const dir = await target.getDirectoryHandle('ET-' + name, {create:true});
      const filename = index + '-' + fingerprint + '.json';
      const file = await dir.getFileHandle(filename, {create:true});
      const old = await file.getFile();
      if (!old.size) {
        const writer = await file.createWritable();
        try { await writer.write(snapshot); await writer.close(); }
        catch (error) { await writer.abort().catch(() => {}); throw error; }
      }
      if (await (await file.getFile()).text() !== snapshot) throw Error('Readback mismatch');
      message = 'Folder backup verified for ' + name + ', checkpoint ' + index + '.';
      render();
    }).catch(() => { message = 'Folder backup failed. Reconnect or download the current backup.'; render(); });
    return queue;
  }
  async function mount(element, getCurrentRun) {
    host = element; currentRun = getCurrentRun;
    await initialize();
    render();
  }
  return {mount, save};
})();
