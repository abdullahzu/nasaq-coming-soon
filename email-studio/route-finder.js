/* Find a catalog scenario locally. Draft creation remains the composer's responsibility. */
window.ET_ROUTE_FINDER = (() => {
  const messages = {
    en: {
      heading:'Find a scenario', label:'What do you need the reader to do?',
      placeholder:'Try signed shop drawings or a template ID', filters:'Narrow by pack, topic or model',
      pack:'Business pack', topic:'Topic', model:'Message model', any:'All',
      reset:'Clear search', own:'Write my own topic', toggle:'العربية',
      empty:n => 'Search '+n+' catalog templates in English or Arabic.',
      none:'No matching scenario. Try fewer words, change a filter, or write your own topic.',
      one:'One match. Choose it to enter the facts.',
      many:n => n+' possible scenarios. Choose one or narrow the search.',
      more:n => 'Showing 3 of '+n+' possible scenarios. Add a topic, pack or keyword to narrow them.'
    },
    ar: {
      heading:'ابحث عن سيناريو', label:'ما الإجراء الذي تريده من القارئ؟',
      placeholder:'جرّب سداد الفاتورة أو أدخل رمز القالب', filters:'تصفية حسب المجموعة أو الموضوع أو نوع الرسالة',
      pack:'مجموعة الأعمال', topic:'الموضوع', model:'نوع الرسالة', any:'الكل',
      reset:'مسح البحث', own:'اكتب موضوعًا خاصًا', toggle:'English',
      empty:n => 'ابحث بالعربية أو الإنجليزية في '+n+' قالبًا.',
      none:'لا توجد نتائج مطابقة. اختصر البحث أو غيّر التصفية أو اكتب موضوعًا خاصًا.',
      one:'نتيجة واحدة. اخترها لإدخال التفاصيل.',
      many:n => 'عدد السيناريوهات المحتملة '+n+'. اختر واحدًا أو حدّد بحثك.',
      more:n => 'نعرض 3 من '+n+' سيناريوهات محتملة. أضف موضوعًا أو مجموعة أو كلمة لتحديد النتائج.'
    }
  };
  const arabicLabels = {
    'AREMDE distribution':'توزيع أريمد', 'Brodan refrigeration':'برودان للتبريد',
    'Education and training providers':'التعليم والتدريب', 'Events and hospitality':'الفعاليات والضيافة',
    'Finance and billing':'المالية والفوترة', 'General business':'الأعمال العامة',
    'NASAQ advisory':'استشارات نسَق', 'People and administration':'الموارد البشرية والإدارة',
    'Procurement and logistics':'المشتريات والخدمات اللوجستية', 'Retail and e-commerce':'التجزئة والتجارة الإلكترونية',
    'Sales and accounts':'المبيعات والحسابات', 'Service and operations':'الخدمة والعمليات',
    'Software and professional services':'البرمجيات والخدمات المهنية', 'Stainless fabrication':'تصنيع الستانلس ستيل',
    'Follow-up':'متابعة', 'Handover and acknowledgment':'تسليم وإقرار بالاستلام',
    'Issue and resolution':'مشكلة وحل', 'Options and decision':'خيارات وقرار',
    'Proposal':'مقترح', 'Recap and agreement':'ملخص واتفاق', 'Request and action':'طلب إجراء',
    'Status update':'تحديث الحالة'
  };
  const stopwords = new Set(('a an and are as at by can could do for from i in is it me my need of on or our please the their them this to we what with would you your '+
    'اطلب اريد الي ان او اي رساله علي عن في ما من هو هي و هذا هذه يرجى').split(' '));
  function tokens(value) {
    return (String(value || '').replace(/\{\{[^}]+\}\}/g,' ').normalize('NFKD').toLowerCase()
      .replace(/[\p{M}ـ]/gu,'').replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه')
      .match(/[\p{L}\p{N}]+/gu) || []).map(word => {
        if (/^(?:وال|بال|لل|ال).{2,}/u.test(word)) return word.replace(/^(?:وال|بال|لل|ال)/u,'');
        return /^[a-z]{4,}s$/.test(word) && !word.endsWith('ss') ? word.slice(0,-1) : word;
      }).filter(word => !stopwords.has(word));
  }
  function indexCatalog(catalog) {
    const frequency = new Map();
    const records = catalog.map(template => {
      const words = new Map();
      const add = (value, weight) => {
        for (const word of tokens(value)) words.set(word, Math.max(weight, words.get(word) || 0));
      };
      add(template.title,5); add(template.subjectAr,5); add(template.subject,4);
      add((template.keywords || []).join(' '),5); add(template.topic,4);
      for (const tag of [template.model,template.pack]) {add(tag,2); add(arabicLabels[tag],2);}
      for (const word of words.keys()) frequency.set(word,(frequency.get(word) || 0)+1);
      const phrases=[template.title,template.subject,template.subjectAr,...(template.keywords || [])]
        .map(value => tokens(value).join(' ')).filter(Boolean);
      return {template,words,phrases};
    });
    return {records,frequency};
  }
  function search(index, query, filters) {
    const raw = query.trim().toLowerCase();
    const terms = [...new Set(tokens(raw))];
    const hits = [];
    const phrase=terms.join(' ');
    for (const {template,words,phrases} of index.records) {
      if (Object.entries(filters).some(([key,value]) => value && template[key] !== value)) continue;
      if (raw === template.id) return [template];
      if (!raw) {hits.push({template,score:0}); continue;}
      let score=0, matched=0;
      for (const word of terms) {
        if (!words.has(word)) continue;
        matched++;
        score += words.get(word) * Math.log1p(index.records.length/index.frequency.get(word));
      }
      if (!matched || matched < Math.ceil(terms.length/2)) continue;
      // Prefer a complete phrase in a concise subject or keyword over scattered generic terms.
      if (terms.length>1) {
        const lengths=phrases.filter(value => (' '+value+' ').includes(' '+phrase+' ')).map(value => value.split(' ').length);
        if (lengths.length) score+=8*terms.length/Math.min(...lengths);
      }
      hits.push({template,score:score*matched/terms.length});
    }
    return hits.sort((a,b) => b.score-a.score || a.template.title.localeCompare(b.template.title)).map(hit => hit.template);
  }
  function mount(catalog, choose, writeOwn) {
    const el = id => document.getElementById('route-'+id);
    const root = el('finder'), query=el('query'), results=el('results'), index=indexCatalog(catalog);
    const keys=['pack','topic','model'];
    let lang='en';
    const localLabel = value => lang==='ar' && arabicLabels[value] || value;
    function fillFilters() {
      let available=catalog;
      for (const key of keys) {
        const select=el(key), previous=select.value;
        const values=[...new Set(available.map(template => template[key]))].sort((a,b) => localLabel(a).localeCompare(localLabel(b),lang));
        select.replaceChildren(new Option(messages[lang].any,''),...values.map(value => new Option(localLabel(value),value)));
        select.value=values.includes(previous) ? previous : '';
        if (select.value) available=available.filter(template => template[key]===select.value);
      }
    }
    function render() {
      const text=messages[lang], filters=Object.fromEntries(keys.map(key => [key,el(key).value]));
      const active=Boolean(query.value.trim() || Object.values(filters).some(Boolean));
      const hits=active ? search(index,query.value,filters) : [];
      el('status').textContent= !active ? text.empty(catalog.length) : hits.length===0 ? text.none :
        hits.length===1 ? text.one : hits.length>3 ? text.more(hits.length) : text.many(hits.length);
      results.replaceChildren();
      for (const template of hits.slice(0,3)) {
        const button=document.createElement('button'), details=document.createElement('span');
        button.type='button'; button.dataset.routeId=template.id;
        const title=document.createElement('strong'); title.lang=lang; title.dir='auto';
        title.textContent=lang==='ar' ? template.subjectAr.replace(/\{\{[^}]+\}\}/g,'…') : template.title;
        details.dir='auto'; details.textContent=[localLabel(template.pack),template.topic,localLabel(template.model),template.id].join(' · ');
        button.append(title,details); button.addEventListener('click',() => choose(template)); results.append(button);
      }
      results.hidden=!hits.length; el('actions').hidden=!active;
    }
    function localize() {
      const text=messages[lang];
      root.lang=lang; root.dir=lang==='ar'?'rtl':'ltr';
      const ids={heading:'heading',label:'label','filter-label':'filters','pack-label':'pack','topic-label':'topic','model-label':'model',reset:'reset',own:'own',lang:'toggle'};
      for (const [id,key] of Object.entries(ids)) el(id).textContent=text[key];
      query.placeholder=text.placeholder; el('lang').lang=lang==='ar'?'en':'ar'; fillFilters(); render();
    }
    function reset() {
      query.value=''; for (const key of keys) el(key).value='';
      el('narrow').open=false; fillFilters(); render();
    }
    query.addEventListener('input',render);
    query.addEventListener('keydown',event => {
      if (event.key==='Enter' && !event.isComposing && results.firstElementChild) {event.preventDefault(); results.firstElementChild.focus();}
    });
    for (const key of keys) el(key).addEventListener('change',() => {fillFilters(); render();});
    el('reset').addEventListener('click',() => {reset(); query.focus();});
    el('own').addEventListener('click',() => writeOwn(query.value.trim(),el('pack').value,el('model').value));
    el('lang').addEventListener('click',() => {lang=lang==='en'?'ar':'en'; localize();});
    localize(); root.hidden=false;
    return reset;
  }
  return {mount};
})();
