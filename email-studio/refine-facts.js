// Deterministic checks for common business-email facts. The reader reviews every revision.
window.ET_REFINE_FACTS = (() => {
  'use strict';
  const number = /[+-]?\d+(?:\.\d+)?/g;
  const protectedText = /⟦[^⟧\n]+⟧|\{\{[^{}\n]+\}\}|\[[^\[\]\n]{1,100}\]|https?:\/\/[^\s<>]+|[\w.%+-]+@[\w.-]+\.[a-zA-Z]{2,}|(?<![\p{L}\p{N}])(?:[A-Z][A-Z\d]{0,15}(?:[-/][A-Za-z\d]+)+|[A-Z]{1,10}\d+[A-Z\d]*)(?![\p{L}\p{N}])/gu;
  const idsAndLinks = text => values(text.match(protectedText)?.map(x => x.replace(/[.,;!?،؛]+$/u,'')) || []);
  const values = items => [...new Set(items)].sort().join('\n');
  const tokens = (text,re) => values(text.match(re) || []);
  const matches = (text, patterns) => Object.keys(patterns).filter(key => patterns[key].test(text));
  function digits(s) {
    return s.normalize('NFKC').replace(/[٠-٩۰-۹]/g, c => String(c.charCodeAt(0) - (c <= '٩' ? 0x660 : 0x6f0)))
      .replace(/[\u061c\u200e\u200f\u2066-\u2069]/g,'').replace(/٫/g,'.').replace(/٬/g,'')
      .replace(/(?<=\d),(?=\d{3}(?:\D|$))/g,'').replace(/٪/g,'%').replace(/[−–](?=\d)/g,'-')
      .replace(/\+\s*\/\s*[-−]|\bplus or minus\b/gi,'±');
  }
  function fold(s) {
    return digits(s).toLowerCase().replace(/[\u064b-\u065f\u0670ـ]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي')
      .replace(/[’‘]/g,"'").replace(/n't\b/g,' not').replace(/\r/g,'');
  }
  const months = [
    'january|jan|يناير|كانون الثاني','february|feb|فبراير|شباط','march|mar|مارس|اذار','april|apr|ابريل|نيسان',
    'may|مايو|ايار','june|jun|يونيو|حزيران','july|jul|يوليو|تموز','august|aug|اغسطس|اب',
    'september|sept?|سبتمبر|ايلول','october|oct|اكتوبر|تشرين الاول','november|nov|نوفمبر|تشرين الثاني','december|dec|ديسمبر|كانون الاول'
  ];
  const days = ['monday|mon|الاثنين','tuesday|tues?|الثلاثاء','wednesday|wed|الاربعاء','thursday|thu(?:rs)?|الخميس',
    'friday|fri|الجمعة','saturday|sat|السبت','sunday|sun|الاحد','tomorrow|غدا','today|اليوم','yesterday|امس'];
  function namedDates(text) {
    const result = [];
    for (const [i, names] of months.entries()) {
      const name = '(?:'+names+')';
      // "may" and Arabic "اب" may be ordinary words. Bind them to a day when ambiguous.
      const day = '(\\d{1,2})(?:st|nd|rd|th)?';
      const re = new RegExp('(?<![\\p{L}\\d])(?:'+day+'\\s+(?:of\\s+)?'+name+'|'+name+'\\.?\\s+'+day+')(?![\\p{L}\\d])','gu');
      for (const m of text.matchAll(re)) result.push('month-'+(i+1),'month-day-'+(i+1)+'-'+Number(m[1] || m[2]));
      const standalone = i===4 || i===7
        ? new RegExp('(?:\\b(?:in|by|through|during|for|from|until)\\s+|(?:شهر|في|خلال)\\s+)'+name+'(?![\\p{L}])','u')
        : new RegExp('(?<![\\p{L}])'+name+'(?![\\p{L}])','u');
      if (standalone.test(text)) result.push('month-'+(i+1));
    }
    days.forEach((name,i) => {
      if (new RegExp('(?<![\\p{L}])(?:'+name+')(?![\\p{L}])','u').test(text)) result.push('day-'+i);
    });
    const numeric = text.match(/\b\d{1,4}[-/.]\d{1,2}[-/.]\d{1,4}\b|\b\d{1,2}:\d{2}(?:\s*[ap]m)?\b/g)||[];
    return values(result.concat(numeric));
  }
  const currencies = {
    SAR:'sar|saudi riyals?|ريال(?:ا)? سعود(?:ي|يا)|ريالات سعودية|﷼', USD:'usd|us dollars?|دولار(?:ا)? امريكي(?:ا)?|دولارات امريكية|\\$',
    EUR:'eur|euros?|يورو|€', GBP:'gbp|pounds? sterling|جنيه استرليني|£', AED:'aed|uae dirhams?|درهم اماراتي|دراهم اماراتية',
    JOD:'jod|jordanian dinars?|دينار اردني', QAR:'qar|qatari riyals?|ريال قطري', KWD:'kwd|kuwaiti dinars?|دينار كويتي',
    BHD:'bhd|bahraini dinars?|دينار بحريني', OMR:'omr|omani rials?|ريال عماني', CAD:'cad', AUD:'aud', INR:'inr|₹', MXN:'mxn'
  };
  const units = {percent:'%|per ?cent|بالمئة|بالمائة', hz:'hz|hertz|هرتز',volt:'volts?|v|فولت',mm:'mm|millimet(?:er|re)s?|مم|ملم',
    cm:'cm|centimet(?:er|re)s?|سم',kg:'kg|kilograms?|كغ|كجم',lb:'lbs?|pounds?|ارطال|رطل',kW:'kw|kilowatts?|كيلوواط',days:'days?|ايام|يوما|يوم',weeks:'weeks?|اسابيع|اسبوعا?',months:'months?|اشهر|شهرا?|شهور'};
  function measures(text) {
    const result=[];
    for (const [label,pattern] of Object.entries({...currencies,...units})) {
      const unit='(?:'+pattern+')', qty='([+-]?\\d+(?:\\.\\d+)?)';
      const re=new RegExp('(?<![\\p{L}\\d])(?:'+unit+'\\s*'+qty+'(?![\\p{L}\\d])|'+qty+'\\s*'+unit+'(?![\\p{L}]))','gu');
      for (const m of text.matchAll(re)) result.push(label+' '+(m[1]||m[2]));
      if (Object.hasOwn(currencies,label) && new RegExp('(?<![\\p{L}])'+unit+'(?![\\p{L}])','u').test(text)) result.push(label);
    }
    return values(result);
  }
  const countWords=[
    ['one|واحد[ةه]?','1'],['two|اثنان|اثنين|اثنتان|اثنتين|وحدتان|وحدتين|صندوقان|صندوقين','2'],['three|ثلاث[ةه]?','3'],
    ['four|اربع[ةه]?','4'],['five|خمس[ةه]?','5'],['six|ست[ةه]?','6'],['seven|سبع[ةه]?','7'],['eight|ثمانية|ثماني|ثمان','8'],
    ['nine|تسع[ةه]?','9'],['ten|عشر[ةه]?','10'],['eleven|احد عشر','11'],['twelve|اثنا عشر','12']
  ];
  function countText(text) {
    // An editorial instruction to choose one course of action is not an inventory quantity.
    text=text.replace(/\b(choose|select|authorize|authorise|pick) one (?:course of action|of the following (?:options|actions|steps))\b/g,'$1 a course of action');
    for (const [word,amount] of countWords) {
      text=text.replace(new RegExp('(?<![\\p{L}\\p{N}])(?:و(?=[ء-ي]))?(?:'+word+')(?![\\p{L}\\p{N}])','gu'),' '+amount);
    }
    return text;
  }
  const statuses={
    ordered:/\bordered\b|\bon order\b|\border (?:of|for)\b|\bof (?:the )?\d+ (?:units?|items?|pieces?)\b|طلبتم|طلبنا|الكمية المطلوبة|العدد المطلوب|^المطلوب\s*[:：]?\s*\d|اصل \d|في الطلب|تم طلب/,
    collected:/\bcollected\b|\bpicked up\b|\btook delivery\b|استلم|تسلم|المستلم|جر[يى] استلام|تم استلام|تم تحصيل|تم جمع/,
    received:/\breceived\b|\breceipt of\b/,
    pending:/\bpending\b|\bremain(?:ing|s|ed)?\b|\boutstanding\b|\bawaiting\b|\bleft\b|متبقي|بانتظار|في انتظار|تبق|بقي|معلق/,
    ready:/\bready\b|\bavailable for (?:pickup|collection)\b|جاهز|الجاهز/,
    stock:/\b(?:replacement stock|in (?:stock|inventory)|on hand|available as replacements?)\b|المخزون المتاح|(?:يتوفر|يتوافر) في المخزون|متوفر(?:ة)? كبديل|تتوفر|لدينا\s+\d+\s+(?:وحدات|قطع|بطانات)/,
    delivered:/\bdelivered\b|تم تسليم|سلمنا/,shipped:/\bshipped\b|\bdispatched\b|تم شحن|شحنا/,
    approved:/\bapproved\b|\bauthori[sz]ed\b|اعتمدنا|وافقنا|تم اعتماد|معتمد/,
    rejected:/\brejected\b|\bdeclined\b|رفضنا|مرفوض|رفضت/,
    paid:/\bpaid\b|سددنا|مدفوع|تم السداد/
  };
  const names={
    invoice:/\binvoice\b|فاتورة|فاتوره|الفاتور/,packing:/\bpacking list\b|قائمة التعبئة/,
    parts:/\b(?:spare[- ]parts?|parts) list\b|قائمة قطع الغيار/,order:/\border form\b|\bpurchase order\b|نموذج الطلب|امر الشراء/,
    drawing:/\bdrawings?\b|المخطط|الرسم|مخطط/,quotation:/\bquot(?:e|ation)\b|عرض السعر/,contract:/\b(?:contract|agreement)\b|العقد|الاتفاقية/,
    certificate:/\bcertificate\b|الشهادة|شهادة/,photo:/\b(?:photos?|photographs?)\b|الصور|الصورة/
  };
  function attachmentState(s) {
    if (/\b(?:not|never) (?:yet )?(?:been )?(?:attached|enclosed)|\bno (?:file|document|attachment)(?:s)? (?:is |are )?(?:attached|enclosed|included)|لم (?:نرفق|يرفق)|غير مرفق|لا يوجد (?:اي )?مرفق/.test(s)) return 'absent';
    if (/\b(?:will|to) follow\b|\bwill (?:be (?:sent|attached)|send|attach)\b|سنرسل|سنرفق|سيرسل|سيتبع|لاحقا/.test(s)) return 'later';
    if (/\battached\b|\benclosed\b|\bas an attachment\b|بالمرفقات|نرفق|ارفقنا|مرفق|تجدون طيه/.test(s)) return 'attached';
    return '';
  }
  function clauses(text) {
    return text.replace(/(?<=\d)\.(?=\d)/g,'·')
      .split(/[.,،;؛!?؟\n]+|\b(?:and|but|whereas|while)\b|(?:^|\s)و(?=استلم|اعتمد|وافق|بقي|تبق|تم |رفض|شحنا|سلمنا|سددنا|طلبنا|طلبتم|لم |سنرسل|سنرفق)/u)
      .map(s=>s.replace(/·/g,'.').trim()).filter(Boolean);
  }
  function quantityRoles(text) {
    const result=[];
    for (const c of clauses(countText(text))) {
      const numeric=[...c.matchAll(number)];
      for (const key of matches(c,statuses)) {
        if (!numeric.length) continue;
        const position=c.search(statuses[key]);
        const nearest=numeric.reduce((a,b)=>Math.abs(position-a.index)<=Math.abs(position-b.index)?a:b);
        result.push(key+' '+nearest[0]);
      }
    }
    return values(result);
  }
  const dimensionUnits='(?:mm|cm|millimet(?:er|re)s?|centimet(?:er|re)s?|مم|ملم|سم)';
  const measurement=new RegExp('([+-]?\\d+(?:\\.\\d+)?)\\s*(?:±\\s*(\\d+(?:\\.\\d+)?)\\s*)?('+dimensionUnits+')(?![\\p{L}])','gu');
  function drawingDimensions(text) {
    const tolerances=[],roles={specified:[],measured:[]};
    // In paired dimensions, the two readings correspond to the order of the two labels.
    text=text.replace(/\b(measured|specified) and (specified|measured)\b[^.;\n]{0,100}\brespectively\b/g,(phrase,first,second)=>{
      const readings=[...phrase.matchAll(measurement)];
      if(first===second||readings.length!==2||readings.some(r=>r[2]))return phrase;
      roles[first].push(readings[0][1]);roles[second].push(readings[1][1]);return ' ';
    });
    for(const c of clauses(text)){
      const readings=[...c.matchAll(measurement)];
      for(const [,nominal,tolerance] of readings) if(tolerance) tolerances.push(nominal+' ± '+tolerance);
      // Multiple readings without separate labels are ambiguous; do not guess their roles.
      if(readings.length!==1)continue;
      const role=/\b(?:specifies|specified|required|nominal|target|calls for)\b|المطلوب|الاسمي|ينص المخطط|يحدد المخطط/.test(c)?'specified':
        /\b(?:measured|measurement|observed|actual|inspection .{0,50}found)\b|نتيجة القياس|سجل الفحص|المقاس الفعلي/.test(c)?'measured':'';
      if(role)roles[role].push(readings[0][1]);
    }
    return {tolerance:values(tolerances),specified:values(roles.specified),measured:values(roles.measured)};
  }
  function shipmentDecisions(text){
    const states={trace:[],liability:[],freight:[],release:[]};
    for(const c of clauses(text)){
      if(/\b(?:trace|tracing|search|investigation)\b|طلب البحث|عملية البحث|التحقيق/.test(c)&&!/\b(?:if|when|whether|once|until)\b|(?:^|\s)(?:اذا|عندما|حين|متي)\s/.test(c)){
        if(/\bnot (?:yet )?(?:been )?closed\b|لم (?:يتم اغلاق|يغلق)|غير مغلق/.test(c))states.trace.push('open');
        else if(/\bnot (?:yet )?open\b|غير مفتوح/.test(c))states.trace.push('not open');
        else if(/\b(?:is|remains|still|stays) open\b|\bongoing\b|مفتوح|لا يزال جاريا|ما زال جاريا/.test(c))states.trace.push('open');
        else if(/\b(?:closed|concluded)\b|اغلق|مغلق|اقفل/.test(c))states.trace.push('closed');
      }
      if(/\b(?:liability|liable|responsibility)\b|مسؤولية|مسؤول عن/.test(c)){
        if(/\b(?:undecided|unresolved|undetermined|unconfirmed|under review|not (?:yet )?(?:been )?(?:determined|decided|settled|confirmed))\b|لم تحسم|لم تتحدد|لم تثبت|لم يصدر قرار|غير محسومة|قيد (?:البحث|المراجعة)/.test(c))states.liability.push('unresolved');
        else if(/\b(?:not liable|denied liability)\b|غير مسؤول|انتفت مسؤولية/.test(c))states.liability.push('denied');
        else if(/\b(?:is|was|held) liable\b|\b(?:accepts?|accepted|assumes?|assumed) (?:full )?(?:liability|responsibility)\b|\bliability (?:is |was |has been )?(?:settled|confirmed)\b|ثبتت مسؤولية|حسمت مسؤولية|الناقل مسؤول عن|يتحمل الناقل مسؤولية/.test(c))states.liability.push('assigned');
      }
      if(/\bfreight\b|(?:تكلفة|رسوم|اجرة) (?:ال)?شحن/.test(c)){
        if(/\b(?:lacks? approval|awaiting approval|waiting for approval|pending approval|not (?:yet )?(?:been )?approved|unapproved)\b|بانتظار الاعتماد|ب(?:انتظار|حاجة الي) الموافقة|لم تعتمد|لم توافق|غير معتمدة/.test(c))states.freight.push('not approved');
        else if(/\b(?:approved|authorized|authorised)\b|(?:^|\s)و?اعتمدت تكلفة|تكلفة الشحن معتمدة|تم اعتماد/.test(c))states.freight.push('approved');
      }
      if(/\b(?:is|was|remains|still) (?:on hold|held)\b|\b(?:we are|we're) holding (?:the|this) (?:item|bracket|shipment|order|part)\b|^(?:(?:لا يزال|ما زال) )?(?:الصنف|الحامل|البند|الطلب|الشحنة) معلق|ابقينا .{1,32} قيد التعليق/.test(c))states.release.push('held');
      if(/\b(?:is|was|has been) (?:cleared for release|released)\b|(?:^|\s)و?افرج عن|تم الافراج عن/.test(c))states.release.push('released');
      if(/\bconcession (?:was |is |has been |already )*approved\b|(?:^|\s)و?اعتمد الاستثناء|الاستثناء (?:الذي )?(?:اعتمد|معتمد)/.test(c))states.release.push('concession approved');
    }
    return Object.fromEntries(Object.entries(states).map(([label,list])=>[label,values(list)]));
  }
  // An identifier can survive the rewrite but move to a different role.
  function traceReferences(raw) {
    const labeled=/(?:\b(?:trace|tracing request|trace (?:number|ref(?:erence)?))|طلب البحث|مرجع التتبع|رقم التتبع)\s*[:#]?\s*([a-z][a-z\d]{0,15}(?:[-/][a-z\d]+)+|[a-z]{1,10}\d+[a-z\d]*)(?![\p{L}\p{N}])/giu;
    return values([...raw.matchAll(labeled)].map(m=>m[1].toUpperCase()));
  }
  function writtenRelease(text) {
    const permission=/(?:\bwritten (?:authori[sz]ation|approval|consent|permission|sign[- ]off|clearance)\b|\bin writing\b|(?:اعتماد|موافقة|اذن|تصريح|تفويض)[^.!؟\n]{0,12}(?:خطي|كتاب[ية])|خطيا|كتابة)/;
    const release=/\breleas(?:e[ds]?|ing)\b|\bship(?:ping|ment)?\b|افراج|شحن/;
    if(!permission.test(text)||!release.test(text))return '';
    const states=['written'];
    for(const c of clauses(text)){
      if(!permission.test(c)||/\b(?:whether|if|once|when)\b|(?:^|\s)(?:هل|اذا)\s/.test(c))continue;
      if(/\b(?:not (?:need|require)|without (?:any )?written|no written|(?:not|never) (?:required|necessary|needed))\b|لا (?:يلزم|تحتاج|نحتاج|يتطلب|يشترط)|دون (?:الحاجة الي )?(?:اعتماد|موافقة|اذن)|غير (?:لازم|مطلوب)/.test(c)){
        // A prohibition on release *without* approval preserves the requirement.
        if(!/\b(?:cannot|can not|(?:must|do|will|shall|may|is|are) not|never|no release|no shipment)\b[^.;]{0,65}\bwithout\b|(?:لا يجوز|لا يمكن|يمنع|لن نفرج)[^،.]{0,50}دون/.test(c))states.push('waived');
      }
      if(/\b(?:we (?:already )?have (?:received |obtained )?(?:the |your )?written|written (?:authori[sz]ation|approval|consent|permission|sign[- ]off|clearance) (?:is|was|has been) (?:granted|issued|obtained|received))\b|(?:^|\s)(?:صدر|ورد|تلقينا|حصلنا علي) (?:ال)?(?:اعتماد|موافقة|اذن|تصريح)/.test(c))states.push('granted');
    }
    return values(states);
  }
  function shipmentClaims(text){
    const result=new Set();
    for(const c of clauses(countText(text))){
      // Do not turn a question, prerequisite, negation or proposed action into a completed event.
      if(/^(?:has|have|had|is|are|was|were|can|may|could|would|should|do|does|did) (?:the|our|we|this|they)\b/.test(c))continue;
      if(/\b(?:if|once|when|whether|unless|not|never|no|maybe|possibly|perhaps)\b|(?:^|\s)(?:و?لم|لن|لا|غير|هل|اذا|ربما|ان امكن)\s/.test(c))continue;
      if(/\b(?:carrier|courier) (?:has |had |already )*(?:located|found|recovered)\b|\b(?:shipment|parcel|consignment) (?:was|is|has been) (?:located|found|recovered)\b|(?:^|\s)(?:عثر الناقل علي|عثر علي (?:الشحنة|الطرد)|استعاد الناقل (?:الشحنة|الطرد))/.test(c))result.add('found');
      if(/\b(?:is|are|were|was|have been|has been|we have|we) (?:already )?(?:allocated|reserved|earmarked)\b|(?:^|\s)(?:خصص(?:ت|نا)|حجز(?:ت|نا)) (?:البدائل|البطانات|الكمية|الوحدات|القطع)|(?:البطانات|القطع|البدائل) (?:محجوزة|مخصصة)/.test(c))result.add('allocated');
      if(/\b(?:left (?:our |the )?warehouse|replacement (?:has )?left (?:stock|the depot))\b|غادرت (?:البدائل|الشحنة) (?:مستودعنا|المستودع)/.test(c))result.add('departed');
      if(/\b(?:can|may) (?:now (?:ship|be released)|(?:ship|be released) (?:now|immediately))\b|يمكن (?:شحن|ارسال|الافراج عن) (?:الحامل|الصنف|القطعة) (?:الان|فورا)/.test(c))result.add('cleared');
    }
    return result;
  }
  const charges = {
    freight:/\b(?:freight|carriage|shipping (?:fee|charge|cost))\b|اجرة الشحن|تكلفة الشحن|رسوم الشحن/,
    service:/\bservice (?:fee|charge|cost)\b|اجرة الخدمة|رسوم الخدمة/,
    tax:/\b(?:vat|tax)\b|قيمة مضافة|الضريبة/,discount:/\bdiscount\b|خصم/,
    deposit:/\b(?:deposit|down payment)\b|عربون|الدفعة المقدمة/,
    balance:/\b(?:balance|retention)\b|الرصيد|المحتجز/
  };
  function chargeAmounts(text) {
    const result=[];
    for (const c of clauses(text)) {
      const roles=matches(c,charges);
      if (!roles.length) continue;
      const amount=measures(c);
      if (amount) for (const role of roles) result.push(role+':'+amount);
    }
    return values(result);
  }
  const invoiceRoles = {
    disputed:/\b(?:disputed|under (?:review|dispute)|in dispute|being disputed|questioned (?:amount|charge|line))\b|قيد المراجعة|(?:محل|موضع) (?:الاعتراض|النزاع)|(?<!غير )المعترض عليه/,
    other:/\b(?:undisputed|uncontested|(?:the )?(?:other|remaining) (?:lines?|items?|charges?))\b|(?:ال|لل)(?:بنود|مبالغ) (?:الاخري|المتبقية)|غير (?:المعترض عليه|المتنازع عليه)/
  };
  const frequencyRoles = {
    ordered:/\b(?:order(?:ed)?|purchase order|ordered specification)\b|(?:في |حسب |وفق )(?:ال)?طلب|الطلب|التردد المطلوب/,
    site:/\b(?:site|on[- ]site|mains)\b|الموقع|التغذية الفعلية/
  };
  function labeledMeasures(text,roles,unit){
    const result={};
    // A model and its frequency can be comma-separated within the same clause.
    const joined=text.replace(/([\p{L}\p{N}]+(?:[-/][\p{L}\p{N}]+)+),\s*(?=\d+(?:\.\d+)?\s*(?:hz\b|hertz\b|هرتز))/gu,'$1 ');
    for(const clause of clauses(joined)){
      const labels=matches(clause,roles);
      if(labels.length!==1)continue;
      const readings=measures(clause).split('\n').filter(value=>unit.test(value));
      if(readings.length!==1)continue;
      (result[labels[0]]??=new Set()).add(readings[0]);
    }
    return result;
  }
  function swappedMeasures(original,candidate,roles,unit){
    const source=labeledMeasures(original,roles,unit), proposed=labeledMeasures(candidate,roles,unit);
    const [first,second]=Object.keys(roles);
    if(source[first]?.size!==1||source[second]?.size!==1)return false;
    // A changed role is actionable when a clearly labeled value comes from the opposite original role.
    return [first,second].some((role,i)=>{
      const other=i===0?second:first;
      if(proposed[role]?.size!==1)return false;
      const [value]=proposed[role];
      return !source[role].has(value)&&source[other].has(value);
    });
  }
  const operations = {
    collected:/\bcollected\b|\bpicked up\b|\breceived\b|استلم|جر[يى] استلام|تم استلام|تسلم/,

    paid:/\b(?:unpaid|paid)\b|\b(?:payment (?:has been |was |is )?received|received payment)\b|سداد الفاتورة|تسديد الفاتورة|مدفوعة?|مسددة?|سددنا/,
    shipped:/\bshipped\b|\bdispatched\b|\b(?:sent|sent out) (?:the |a )?replacement\b|\breplacement (?:has |had )?(?:already )?(?:been |was )?sent\b|(?:تم|يتم) شحن|الطلب مشحون|شحنا|ارسلنا البديل|ارسل البديل بالفعل|(?:جر[ىي]|تم) ارسال البديل/,
    delivered:/\bdelivered\b|(?:تم|يتم) تسليم|سلمنا الطلب/,
    approved:/\bapproved\b|(?:تم|تتم|تمت) (?:الموافقة|اعتماد)|غير معتمد|اعتمدنا/,
    signed:/\bsigned\b|(?:تم|يتم) توقيع|موقع من/
  };
  function operationalState(text) {
    const result=[];
    for (const c of clauses(text)) {
      // “Freight lacks approval” and “freight has not been approved” state the same status.
      if(shipmentDecisions(c).freight==='not approved')result.push('approved:negative');
      for (const key of matches(c,operations)) {
        const match=operations[key].exec(c);
        const context=c.slice(Math.max(0,match.index-45),match.index+match[0].length);
        const negative=/\b(?:not|never|no|unpaid)\b|(?:^|\s)(?:لم|لن|غير|ليس|ليست|لا)(?:\s|$)/.test(context);
        result.push(key+':'+(negative?'negative':'positive'));
      }
    }
    return values(result);
  }
  function attachmentFacts(text) {
    const result=[];
    for (const c of clauses(text)) {
      const status=attachmentState(c);
      if (status) result.push(status+':'+matches(c,names).sort().join(','));
    }
    return values(result);
  }
  const uncertainty=/\bunconfirmed\b|\b(?:not|yet to be) (?:yet )?(?:been )?confirmed|\bno confirmed\b|\bno (?:firm |confirmed )?(?:delivery |dispatch )?date\b|\bnot guaranteed|غير مؤكد|لم يتاكد|لم (?:يتم )?تاكيد|لم نؤكد/;
  const tentative=/\b(?:possible|proposed|provisional|tentative|estimated?|forecast|target(?:ed)?)\b|\b(?:may|might|could) (?:be |arrive|ship|deliver)|محتمل|مقترح|تقديري|مبدئي|متوقع|نستهدف/;
  const promise=/\bwe (?:confirm|guarantee|commit|promise)\b|\b(?:is|are|has been|have been) (?:now )?(?:confirmed|guaranteed|approved)\b|\b(?:will|shall) (?:be )?(?:deliver(?:ed)?|ship(?:ped)?|dispatch(?:ed)?|arrive|pay|refund|complete)\b|\b(?:delivery|shipment|dispatch) (?:is )?(?:confirmed|guaranteed)\b|نؤكد|نضمن|نلتزم|تم تاكيد|سنسلم|سنشحن|سيتم (?:تسليم|شحن)|سيصل/;
  const actions = {
    payment:/\bpay(?:ment|ing|s)?\b|\bsettlement\b|السداد|الدفع|السعر|دفع|سداد/,
    approval:/\bapprov(?:al|ed?)\b|\bauthori[sz]ation\b|الموافقة|الاعتماد|موافقة|اعتماد/,
    delivery:/\b(?:delivery|shipment|dispatch|collection)\b|التسليم|الشحن|الاستلام/,
    signature:/\bsignature\b|\bsigned\b|التوقيع|توقيع/
  };
  function conditionalFacts(text) {
    const result=[];
    for (let c of clauses(text)) {
      // "ما إذا" introduces an indirect question. "لم تُحسم بعد" describes a pending decision.
      c=c.replace(/ما اذا|(?<=لم (?:تحسم|يتقرر|تتحدد|تثبت|تعتمد)) بعد(?=\s|$)|(?<=لم توافق [\p{L}]{1,20}) بعد(?= علي)/gu,'');
      const rel=/\b(before|prior to|until|after|upon|once|subject to|only if|provided (?:that)?|conditional on|if)\b|(?<![\p{L}\p{N}])(?:و|ف)?(?:قبل|بعد|بمجرد|عند|بشرط|رهنا|شريطة|اذا)(?![\p{L}\p{N}])/u.exec(c);
      if (rel) {
        const rest=c.slice(rel.index+rel[0].length).trim();
        if (rel[0]==='بعد' && !rest) continue; // Arabic sentence-final بعد means “yet”.
        const op=/before|prior|قبل/.test(rel[0])?'before':/after|upon|once|بعد|بمجرد|عند/.test(rel[0])?'after':/until/.test(rel[0])?'until':'conditional';
        result.push(op+':'+matches(rest,actions).sort().join(','));
      }
    }
    const terms={nonexclusive:/\bnon[- ]exclusive\b|غير حصري/, exclusive:/\bexclusive\b|حصري/,
      refundable:/\brefundable\b|قابل للاسترداد/,nonrefundable:/\bnon[- ]refundable\b|غير قابل للاسترداد/,
      included:/\b(?:tax|vat) (?:is )?included\b|شامل الضريبة/,excluded:/\b(?:tax|vat) (?:is )?excluded\b|غير شامل الضريبة/};
    return values(result.concat(matches(text,terms)));
  }
  function decisionState(text) {
    const result=[];
    if (uncertainty.test(text)) result.push('unconfirmed');
    if (tentative.test(text)) result.push('tentative');
    // Strip explicit negatives before matching words such as "confirmed".
    const direct=clauses(text).some(c => !uncertainty.test(c) && promise.test(c));
    if (direct) result.push('commitment');
    return values(result);
  }
  function signOff(body) {
    const lines=body.trim().replace(/\r/g,'').split('\n');
    const at=lines.findLastIndex(l=>/^(?:best regards|kind regards|warm regards|regards|sincerely|مع (?:خالص )?التحية|اطيب التحيات|وتفضلوا بقبول فائق الاحترام)[،,.! ]*$/u.test(fold(l.trim())));
    return at<0?'':lines.slice(at+1).map(l=>l.trim()).filter(Boolean).join('\n');
  }
  function dominantScript(body,context) {
    // Compare substantive text only. Names, mixed references and short labels are inconclusive.
    let core=body;
    for (const literal of [context?.signature,context?.terms,context?.audience]) {
      if (typeof literal==='string' && literal.trim()) core=core.split(literal.trim()).join(' ');
    }
    core=core.replace(protectedText,' ').split('\n').filter(line=>!/^\s*(?:dear\b|hello\b|hi\b|best regards|kind regards|warm regards|regards[,!. ]*$|مع التحية|مع خالص التحية|أطيب التحيات|تحية طيبة|مرحبًا|مرحباً)/i.test(line)).join(' ');
    const latin=(core.match(/[A-Za-z]/g)||[]).length;
    const ar=(core.match(/[ء-ي]/g)||[]).length;
    if (latin>=12 && latin>3*ar) return 'en';
    if (ar>=12 && ar>3*latin) return 'ar';
    return '';
  }
  const arabicReasons = {
    'Check which amount is disputed and which belongs to the other invoice lines.':'تحقّق من المبلغ محل الاعتراض والمبلغ المقابل لبقية بنود الفاتورة.',
    'Check the ordered frequency against the frequency recorded for the site.':'تحقّق من التردد المحدد في الطلب والتردد المسجّل للموقع.',
    'The main text appears to have changed language.':'يبدو أن لغة النص الرئيسي تغيّرت.',
    'A reference, link, email address or placeholder changed.':'تغيّر مرجع أو رابط أو عنوان بريد إلكتروني أو حقل مؤقت.',
    'The reference attached to the shipment trace changed.':'تغيّر المرجع المرتبط بطلب البحث عن الشحنة.',
    'Check the written authorization required for release.':'تحقّق من شرط الاعتماد الخطّي للإفراج عن الصنف وحالة صدوره.',
    'Check whether the carrier has located the shipment.':'تحقّق من حالة العثور على الشحنة.',
    'Check whether the replacement stock was reserved or allocated.':'تحقّق من حالة حجز المخزون البديل أو تخصيصه.',
    'Check whether the shipment has left the warehouse.':'تحقّق مما إذا كانت الشحنة قد غادرت المستودع.',
    'Check whether immediate release or dispatch was authorized.':'تحقّق من اعتماد الإفراج أو الإرسال الفوري.',
    'A number or quantity changed.':'تغيّر رقم أو كمية.',
    'A date, weekday or time changed.':'تغيّر تاريخ أو يوم أو وقت.',
    'An amount, currency, percentage or measurement changed.':'تغيّر مبلغ أو عملة أو نسبة أو وحدة قياس.',
    'Check which amount belongs to each charge.':'تحقق من المبلغ المنسوب إلى كل بند من الرسوم.',
    'Check which quantity belongs to each status.':'تحقق من الكمية المرتبطة بكل حالة.',
    'Check the specified and measured dimensions and the tolerance.':'راجع البُعد المطلوب ونتيجة القياس وحدود التفاوت المسموح.',
    'The shipment search status changed.':'تغيّرت حالة البحث عن الشحنة.',
    'The stated liability changed.':'تغيّرت حالة تحديد المسؤولية.',
    'The approval status of the freight cost changed.':'تغيّرت حالة اعتماد تكلفة الشحن.',
    'The hold, release or concession status changed.':'تغيّرت حالة التعليق أو الإفراج أو قبول الاستثناء.',
    'A payment, dispatch, delivery, approval or signature status changed.':'تغيّرت حالة السداد أو الشحن أو التسليم أو الموافقة أو التوقيع.',
    'Check which document is attached, missing or due later.':'تحقق من حالة كل مستند، وهل هو مرفق أو غير مرفق أو سيُرسل لاحقًا.',
    'Check the level of certainty, approval or commitment.':'راجع ما إذا كانت الصياغة تعبّر عن احتمال أو موافقة أو التزام.',
    'Check the payment, approval or other commercial conditions.':'تحقق من شروط السداد أو الموافقة أو غيرها من الشروط التجارية.',
    'The sender signature changed.':'تغيّر توقيع المرسل.',
    'The approved wording for this business changed.':'تغيّرت الصياغة المعتمدة لهذه المنشأة.',
    'The named recipient in the greeting changed.':'تغيّر المخاطَب المذكور في التحية.'
  };
  function check(original,candidate,context={}) {
    const reasons=[];
    const a=original.subject+'\n'+original.body,b=candidate.subject+'\n'+candidate.body;
    if (a===b) return {ok:true,reasons};
    const rawA=digits(a),rawB=digits(b), t1=fold(a),t2=fold(b);
    const noIds = raw=>fold(raw.replace(protectedText,' '));
    const n1=noIds(rawA), n2=noIds(rawB);
    const compare=(left,right,msg)=>{if(left!==right) reasons.push(msg);};
    compare(idsAndLinks(rawA),idsAndLinks(rawB),'A reference, link, email address or placeholder changed.');
    compare(tokens(countText(n1),number),tokens(countText(n2),number),'A number or quantity changed.');
    const traceA=traceReferences(rawA),traceB=traceReferences(rawB);
    if(traceA&&traceB)compare(traceA,traceB,'The reference attached to the shipment trace changed.');
    compare(writtenRelease(t1),writtenRelease(t2),'Check the written authorization required for release.');
    const claimsA=shipmentClaims(t1),claimsB=shipmentClaims(t2);
    for(const [state,reason] of Object.entries({
      found:'Check whether the carrier has located the shipment.',
      allocated:'Check whether the replacement stock was reserved or allocated.',
      departed:'Check whether the shipment has left the warehouse.',
      cleared:'Check whether immediate release or dispatch was authorized.'
    }))compare(claimsA.has(state),claimsB.has(state),reason);
    compare(namedDates(t1),namedDates(t2),'A date, weekday or time changed.');
    compare(measures(t1),measures(t2),'An amount, currency, percentage or measurement changed.');
    if(swappedMeasures(t1,t2,invoiceRoles,/^[A-Z]{3} /))reasons.push('Check which amount is disputed and which belongs to the other invoice lines.');
    if(swappedMeasures(t1,t2,frequencyRoles,/^hz /))reasons.push('Check the ordered frequency against the frequency recorded for the site.');
    compare(chargeAmounts(t1),chargeAmounts(t2),'Check which amount belongs to each charge.');
    compare(quantityRoles(n1),quantityRoles(n2),'Check which quantity belongs to each status.');
    const d1=drawingDimensions(n1),d2=drawingDimensions(n2);
    if(d1.tolerance!==d2.tolerance||['specified','measured'].some(role=>d1[role]&&d2[role]&&d1[role]!==d2[role]))reasons.push('Check the specified and measured dimensions and the tolerance.');
    const s1=shipmentDecisions(t1),s2=shipmentDecisions(t2);
    compare(s1.trace,s2.trace,'The shipment search status changed.');
    compare(s1.liability,s2.liability,'The stated liability changed.');
    compare(s1.freight,s2.freight,'The approval status of the freight cost changed.');
    compare(s1.release,s2.release,'The hold, release or concession status changed.');
    compare(operationalState(t1),operationalState(t2),'A payment, dispatch, delivery, approval or signature status changed.');
    compare(attachmentFacts(t1),attachmentFacts(t2),'Check which document is attached, missing or due later.');
    compare(decisionState(t1),decisionState(t2),'Check the level of certainty, approval or commitment.');
    compare(conditionalFacts(t1),conditionalFacts(t2),'Check the payment, approval or other commercial conditions.');
    const signature=typeof context?.signature==='string'?context.signature.trim():'';
    if ((signature && original.body.trimEnd().endsWith(signature) && !candidate.body.trimEnd().endsWith(signature)) ||
        signOff(original.body)!==signOff(candidate.body)) reasons.push('The sender signature changed.');
    const terms=typeof context?.terms==='string'?context.terms.trim():'';
    if (terms && original.body.includes(terms) && !candidate.body.includes(terms)) reasons.push('The approved wording for this business changed.');
    const recipient=typeof context?.audience==='string'?context.audience.trim():'';
    if (recipient && original.body.split('\n',1)[0].includes(recipient) && !candidate.body.split('\n',1)[0].includes(recipient))
      reasons.push('The named recipient in the greeting changed.');
    const originalScript=dominantScript(original.body,context), nextScript=dominantScript(candidate.body,context);
    if (originalScript && nextScript && originalScript!==nextScript && originalScript===original.language)
      reasons.push('The main text appears to have changed language.');
    const arabic=original.language==='ar';
    return {ok:reasons.length===0,reasons:arabic?reasons.map(r=>arabicReasons[r]):reasons};
  }
  return Object.freeze({check});
})();
