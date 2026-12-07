// Read-only Stage 2 planning reference. This module has no run or composer state.
(() => {
  const dispositionLabel = {
    'new candidate': 'New candidate',
    extend: 'Extend existing family',
    reuse: 'Reuse existing family'
  };

  function normalized(value) {
    return String(value ?? '').normalize('NFKD').replace(/\p{M}/gu, '')
      .replace(/ـ/g, '').replace(/ى/g, 'ي').toLowerCase()
      .replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  }

  function node(type, text, className) {
    const el = document.createElement(type);
    if (text !== undefined) el.textContent = text;
    if (className) el.className = className;
    return el;
  }

  function addDetail(list, label, value, lang) {
    const cell = node('div');
    const description = node('dd', value);
    if (lang) {
      description.lang = lang;
      description.dir = lang === 'ar' ? 'rtl' : 'ltr';
    }
    cell.append(node('dt', label), description);
    list.append(cell);
  }

  function mount(root, catalog, plan) {
    if (!root) return;
    const families = new Map(catalog.map(family => [family.id, family]));
    const methods = new Map(plan.methods.flatMap(method => [[method.id, method], [method.method, method]]));
    const routes = plan.routes.map(route => {
      const method = methods.get(route.method);
      const family = families.get(route.nearest);
      const searchable = normalized([
        route.name, route.EN, route.AR, route.id, route.lane, route.reader,
        route.action, route.trigger, route.disposition, route.nearest, family.title, method.method
      ].join(' '));
      return {route, family, method, searchable};
    });

    root.innerHTML = `
      <style>
        #run-route-planner{margin:18px 0;border:1px solid var(--border);border-radius:10px;background:var(--surface);overflow:hidden}
        #run-route-planner>summary{padding:15px 19px;background:var(--sage);font-size:17px;margin:0}
        #run-route-planner .rp-body{padding:16px 19px;display:grid;gap:13px}
        #run-route-planner .rp-controls{display:grid;grid-template-columns:minmax(0,1.7fr) repeat(2,minmax(0,1fr));gap:10px}
        #run-route-planner .rp-results{display:grid;gap:7px}
        #run-route-planner .rp-item{border:1px solid var(--border);border-radius:7px;overflow-wrap:anywhere}
        #run-route-planner .rp-item>summary{padding:11px 13px;font-size:15px;margin:0}
        #run-route-planner .rp-item>summary small{display:block;margin-inline-start:17px;color:var(--soft);font-weight:450}
        #run-route-planner .rp-info{padding:0 14px 14px;display:grid;gap:12px}
        #run-route-planner .rp-info dl{margin:0;display:grid;gap:10px;grid-template-columns:repeat(2,minmax(0,1fr))}
        #run-route-planner .rp-info dt{font-weight:650;font-size:13px}
        #run-route-planner .rp-info dd{margin:3px 0 0;font-size:14px}
        #run-route-planner .rp-preview dl{margin-top:10px}
        #run-route-planner .rp-preview dd{white-space:pre-wrap}
        #run-route-planner .rp-info h3{padding-top:10px;border-top:1px solid var(--border)}
        #run-route-planner .rp-info a{color:var(--green);justify-self:start}
        #run-route-planner .rp-actions{display:flex;align-items:center;gap:12px;flex-wrap:wrap}
        #run-route-planner .rp-count{color:var(--soft);font-size:14px}
        @media(max-width:700px){#run-route-planner .rp-controls{grid-template-columns:repeat(2,minmax(0,1fr))}#run-route-planner .rp-search{grid-column:1/-1}}
        @media(max-width:480px){#run-route-planner .rp-info dl,#run-route-planner .rp-controls{grid-template-columns:minmax(0,1fr)}#run-route-planner .rp-body{padding:13px}}
      </style>
      <summary>Stage 2 · Route planning</summary>
      <section class="rp-body" aria-label="Route planning reference">
        <p class="rw-help"></p>
        <div class="rp-controls">
          <label class="form-label rp-search">Search in English or Arabic<input type="search" dir="auto" placeholder="Situation, phrase or family ID"></label>
          <label class="form-label">Business area<select data-filter="lane"><option value="">All areas</option></select></label>
          <label class="form-label">Plan for this route<select data-filter="disposition"><option value="">All plans</option></select></label>
        </div>
        <div class="rp-actions"><p class="rp-count" role="status" aria-live="polite"></p><button type="button" class="tiny rp-clear" hidden>Clear filters</button></div>
        <div class="rp-results"></div>
        <div><button type="button" class="rp-more" hidden>Show more routes</button></div>
      </section>`;
    root.querySelector('.rw-help').textContent = 'Edition ' + plan.edition + ' planning reference. Review proposed routes and their closest published families. Drafts use the published catalog.';
    const search = root.querySelector('[type="search"]');
    const area = root.querySelector('[data-filter="lane"]');
    const disposition = root.querySelector('[data-filter="disposition"]');
    const results = root.querySelector('.rp-results');
    const count = root.querySelector('.rp-count');
    const more = root.querySelector('.rp-more');
    const clear = root.querySelector('.rp-clear');
    for (const lane of new Set(plan.routes.map(route => route.lane))) area.add(new Option(lane, lane));
    for (const [key, label] of Object.entries(dispositionLabel)) disposition.add(new Option(label, key));

    function publishedPreview(family) {
      const preview = node('details', undefined, 'rp-preview');
      preview.append(node('summary', 'Compare published template'));
      preview.addEventListener('toggle', () => {
        if (!preview.open || preview.children.length > 1) return;
        const text = node('dl');
        addDetail(text, 'English subject', family.subject, 'en');
        addDetail(text, 'Arabic subject', family.subjectAr, 'ar');
        addDetail(text, 'English body', family.body, 'en');
        addDetail(text, 'Arabic body', family.bodyAr, 'ar');
        preview.append(text);
      });
      return preview;
    }

    function card({route, family, method}) {
      const details = node('details', undefined, 'rp-item');
      const heading = node('summary', route.name);
      heading.append(node('small', route.lane + ' · ' + dispositionLabel[route.disposition]));
      details.append(heading);
      details.addEventListener('toggle', () => {
        if (!details.open || details.children.length > 1) return;
        const info = node('div', undefined, 'rp-info');
        const fields = node('dl');
        for (const [label, value] of [
          ['Trigger', route.trigger], ['Reader', route.reader], ['Requested action', route.action],
          ['What happens next', route.after], ['Evidence or authority', route.evidence],
          ['Closest published family', family.title + ' (' + family.id + ')'],
          ['Why this route', route.difference], ['Planning ID', route.id]
        ]) addDetail(fields, label, value);
        const examples = node('dl');
        addDetail(examples, 'English search example', route.EN, 'en');
        addDetail(examples, 'Arabic search example', route.AR, 'ar');
        const variants = node('dl');
        for (const [label, value] of [
          ['Use when', method.when], ['Approach', method.approach],
          ['Example', method.example], ['Check for', method.failure]
        ]) addDetail(variants, label, value);
        const source = node('a', 'Benchmark documentation');
        source.href = route.benchmark;
        source.target = '_blank';
        source.rel = 'noopener noreferrer';
        info.append(fields, publishedPreview(family), node('h3', 'How to find this route'), examples,
          node('h3', 'Writing method · ' + method.method), variants, source);
        details.append(info);
      });
      return details;
    }

    let visible = 8;
    function draw(append = false) {
      const words = normalized(search.value).split(' ').filter(Boolean);
      const matches = routes.filter(({route, searchable}) => (!area.value || route.lane === area.value) &&
        (!disposition.value || route.disposition === disposition.value) &&
        words.every(word => searchable.includes(word)));
      const start = append ? results.children.length : 0;
      if (!append) results.replaceChildren();
      const page = matches.slice(start, visible).map(card);
      results.append(...page);
      more.hidden = visible >= matches.length;
      clear.hidden = !search.value && !area.value && !disposition.value;
      count.textContent = matches.length
        ? 'Showing ' + Math.min(visible, matches.length) + ' of ' + matches.length + ' matching routes.'
        : 'No planning routes match. Try another phrase or clear the filters.';
      if (append && page.length) page[0].firstElementChild.focus();
    }
    function filter() { visible = 8; draw(); }
    search.addEventListener('input', filter);
    area.addEventListener('change', filter);
    disposition.addEventListener('change', filter);
    clear.addEventListener('click', () => {
      search.value = area.value = disposition.value = '';
      filter();
      search.focus();
    });
    more.addEventListener('click', () => { visible += 8; draw(true); });
    draw();
  }
  window.ET_ROUTE_PLANNER = {mount};
})();
