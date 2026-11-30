/* ASMAA content edition: concise attributed reading notes, separate from the spatial/gallery design. */
(function(){
'use strict';
document.title=state.lang==='ar'?'أسماء الله الحسنى | المعاني والمصادر':'The Most Beautiful Names | Meanings and sources';
const BIB={"W":{"ar":"طريق الإسلام · المختصر في معاني أسماء الله الحسنى","en":"Islamway · A concise guide to the Names","url":"https://ar.demo.islamway.net/article/98746/%D8%A7%D9%84%D9%85%D8%AE%D8%AA%D8%B5%D8%B1-%D9%81%D9%8A-%D9%85%D8%B9%D8%A7%D9%86%D9%8A-%D8%A3%D8%B3%D9%85%D8%A7%D8%A1-%D8%A7%D9%84%D9%84%D9%87-%D8%A7%D9%84%D8%AD%D8%B3%D9%86%D9%89"},"I":{"ar":"إسلام ويب · أسماء الله الحسنى","en":"Islamweb · The Most Beautiful Names","url":"https://www.islamweb.net/ar/article/244087"},"R":{"ar":"إسلام ويب · الفرق بين الرحمن والرحيم","en":"Islamweb · Ar-Rahman and Ar-Rahim","url":"https://www.islamweb.net/ar/fatwa/37954"},"S":{"ar":"إسلام ويب · اسم الله السلام","en":"Islamweb · The Name As-Salam","url":"https://www.islamweb.net/ar/article/244411"},"E":{"ar":"إسلام ويب · أسماء الله الحسنى كما وردت في القرآن والسنة","en":"Islamweb · The Divine Names in scripture","url":"https://www.islamweb.net/ar/fatwa/12383"},"H":{"ar":"طريق الإسلام · الجنة لمن أحصى أسماء الله الحسنى","en":"Islamway · The reward for learning the Names","url":"https://ar.demo.islamway.net/article/92785/%D8%A7%D9%84%D8%AC%D9%86%D8%A9-%D9%84%D9%85%D9%86-%D8%A3%D8%AD%D8%B5%D9%89-%D8%A3%D8%B3%D9%85%D8%A7%D8%A1-%D8%A7%D9%84%D9%84%D9%87-%D8%A7%D9%84%D8%AD%D8%B3%D9%86%D9%89"},"F":{"ar":"إسلام ويب · حكم ترديد الأسماء بأعداد معينة","en":"Islamweb · Repeating Names with fixed counts","url":"https://www.islamweb.net/ar/fatwa/205498"},"L":{"ar":"إسلام ويب · شرح القواعد المثلى: الإلحاد في أسماء الله","en":"Islamweb · Deviation concerning the Divine Names","url":"https://audio.islamweb.net/audio/Fulltxt.php?audioid=210817"},"M":{"ar":"إسلام ويب · تسمية الله بما لم يسم به من الإلحاد","en":"Islamweb · Calling Allah by Names not established in revelation","url":"https://www.islamweb.net/ar/fatwa/314593"}};
const entries=[[1,"واسع الرحمة لجميع خلقه.","His mercy extends to all creation.","R","الفاتحة: 1–3"],[2,"تتجلى رحمته الخاصة بالمؤمنين.","His special mercy reaches the believers.","R","الأحزاب: 43"],[3,"له الملك التام والتصرف في جميع الأشياء.","All dominion belongs to Him.","I","الحشر: 23"],[4,"المنزّه عن كل عيب ونقص.","Free from every imperfection.","I","الحشر: 23"],[5,"المنزّه عن النقائص، مصدر السلام.","Perfectly free from deficiency, the source of peace.","S","الحشر: 23"],[6,"يؤمّن عباده ويصدق رسله.","He grants security and confirms His messengers.","I","الحشر: 23"],[7,"المحيط علماً والمطلع على خفايا الأمور.","Aware of all that is hidden.","W","الحشر: 23"],[8,"صاحب العزة والغلبة التي لا تُقهر.","Possessing unconquerable might.","I","الحشر: 23"],[9,"له الجبروت، ويجبر ضعف من يشاء.","Supreme in power and able to mend weakness.","W","الحشر: 23"],[10,"المتعالي عن العيوب، له الكبرياء الحق.","Beyond imperfection; true greatness is His.","I","الحشر: 23"],[11,"خالق المخلوقات ومقدّرها.","Creator and originator of all things.","W","الحشر: 24"],[12,"منشئ الموجودات من العدم.","The One who brings creation into existence.","W","الحشر: 24"],[13,"يمنح المخلوقات صورها كما يشاء.","He gives creation its forms.","W","الحشر: 24"],[14,"كثير المغفرة والستر للذنوب.","Ever forgiving of sins.","W","نوح: 10"],[15,"الغالب الذي خضعت له المخلوقات.","The Subduer before whom creation yields.","W",""],[16,"واسع الهبات والإحسان.","The generous Bestower.","W","آل عمران: 8"],[17,"الذي يوصل الأرزاق إلى خلقه.","The Provider of sustenance.","W",""],[18,"الحاكم الذي يقضي بين عباده بحكمة.","He judges and opens matters with wisdom.","W",""],[19,"لا يخفى عليه ما ظهر أو خفي.","Nothing seen or hidden escapes His knowledge.","W",""],[26,"يسمع الأصوات كلها، سرّها وجهرها.","He hears every voice, whispered or spoken.","W",""],[27,"يبصر كل شيء دقّ أو جلّ.","He sees all things, great and small.","W",""],[30,"لطيف بعباده، يعلم دقائق أحوالهم.","Gentle with His servants and aware of subtleties.","W",""],[31,"محيط ببواطن الأمور ودقائقها.","Fully aware of the inward and hidden.","W",""],[32,"لا يعاجل عباده بالعقوبة مع قدرته.","He is forbearing and does not rush to punish.","W",""],[33,"له العظمة والكبرياء الكاملة.","Perfectly great and majestic.","W",""],[34,"كثير المغفرة والستر لعباده.","Abundant in forgiveness.","W",""],[35,"يشكر اليسير ويثيب عليه بالكثير.","He rewards good generously.","W",""],[37,"له الكِبَر والكمال فوق كل شيء.","Great beyond all comparison.","I",""],[42,"واسع الإحسان والجود والعطاء.","The Generous, abundant in giving.","I",""],[46,"حكيم في خلقه وأمره وتقديره.","Perfect in wisdom and decree.","W",""],[47,"يتودد إلى عباده المؤمنين ويحبهم.","Loving to His faithful servants.","W",""],[62,"الحي حياةً كاملة لا يعتريها فناء.","Ever-living, untouched by death.","I","البقرة: 255"],[63,"القائم بنفسه والمدبّر لشؤون الخلق.","Self-subsisting and sustaining all creation.","W","البقرة: 255"],[67,"المنفرد بصفات الكمال.","Unique in every attribute of perfection.","W","الإخلاص: 1"],[68,"الذي تقصده الخلائق في حاجاتها.","The One to whom all turn in need.","W","الإخلاص: 2"],[73,"ليس قبله شيء.","Nothing precedes Him.","W","الحديد: 3"],[74,"ليس بعده شيء.","Nothing follows Him.","W","الحديد: 3"],[80,"كثير القبول لتوبة العائدين إليه.","He accepts the repentance of His servants.","W",""],[82,"كثير العفو والتجاوز.","Abundant in pardon.","W",""],[94,"الهادي إلى ما فيه صلاح العباد.","He guides His servants toward what benefits them.","W",""]];
const TOPICS={"5-0":{"ar":"تُعرف أسماء الله تعالى من القرآن الكريم والسنة الصحيحة، فلا يُستقل العقل باختراع أسماء له.","en":"The Divine Names are established through the Qur'an and authentic Sunnah, rather than invented by speculation.","refs":["I","E"]},"5-3":{"ar":"للاسم دلالة على الذات وعلى المعنى الذي يتضمنه، وقد يلزم من ذلك معانٍ أخرى؛ وتذكر المصادر المطابقة والتضمن والالتزام.","en":"The sources distinguish between indication by the whole meaning, by what it includes, and by implication.","refs":["I"]},"5-11":{"ar":"إحصاء الأسماء يتصل بتعلمها وفهم معانيها والدعاء بها والعمل بما يقتضيه الإيمان بها.","en":"Enumerating the Names involves learning, understanding and invoking them, not merely reciting a list.","refs":["H","I"]},"5-12":{"ar":"حديث التسعة والتسعين يبيّن فضل إحصائها، ولا يدل وحده على حصر أسماء الله تعالى في هذا العدد.","en":"The narration about ninety-nine Names promises a reward for enumerating them; it does not limit all Divine Names to that number.","refs":["E","I"]},"4-1":{"ar":"قال تعالى: ﴿وَلِلَّهِ الْأَسْمَاءُ الْحُسْنَىٰ فَادْعُوهُ بِهَا﴾ [الأعراف: 180]. وهو أصل في دعاء الله بأسمائه الحسنى.","en":"Qur’an 7:180 instructs believers to invoke Allah by His Most Beautiful Names.","refs":["I","E"]},"2-0":{"ar":"ينبغي إرجاع الأسئلة عن الأسماء الحسنى إلى الفتوى الكاملة وسياقها، لا إلى جمل معزولة من الجواب.","en":"Questions about the Names should be read in their complete fatwa context.","refs":["F"]},"2-2":{"ar":"لا يُنسب إلى اسم من الأسماء فضل خاص أو عدد تكرار محدد دون دليل؛ راجع الفتوى المرتبطة بسياق هذا السؤال.","en":"Specific repeated counts or special merits require evidence; consult the linked fatwa in full.","refs":["F"]},"1-0":{"ar":"كل اسم من أسماء الله الحسنى يدل على معنى يُعرف من الوحي، ومن القراءة النافعة البدء بمعناه وسياق وروده.","en":"Begin with each Name's meaning and its scriptural context.","refs":["I","W"]},"1-2":{"ar":"تُقرن معاني الأسماء بمصادرها الأصلية مع التمييز بين الآية أو الحديث والشرح التحريري.","en":"Each meaning should be anchored to its primary reference, clearly separating text and explanation.","refs":["I","E"]},"3-0":{"ar":"الإلحاد في أسماء الله يعني الميل بها أو بمعانيها عمّا يجب الإيمان به في هذا الباب. وهو هنا باب خاص بأسمائه تعالى، لا مجرد إنكار وجود الله.","en":"In this theological context, ilhad means deviating from what is established regarding Allah’s Names and their meanings; it is not merely a synonym for disbelief in His existence.","refs":["L","M"]},"3-1":{"ar":"من صوره إطلاق أسماء لم تثبت في الوحي، أو تحريف دلالات الأسماء. يُرجع في تفصيل الصور وأحكامها إلى كلام أهل العلم في المصادر المرتبطة.","en":"Examples discussed in the cited references include assigning Names without scriptural basis or distorting established meanings. Read the original explanations for their scope.","refs":["M","L"]},"4-0":{"ar":"إحصاء الأسماء الحسنى يشمل تعلمها وفهم معانيها، لا مجرد ترديد قائمة بالأسماء. تُقرأ النصوص والأدلة في مصادرها.","en":"Learning and understanding the Names is part of engaging with them; it is more than repeating a list. Consult the cited sources.","refs":["H","I"]},"4-2":{"ar":"الذكر عبادة يُراعى فيها ما ثبت من صيغها وأعدادها، ولا تُنسب فضيلة خاصة لتكرار اسم بعدد معين إلا بدليل.","en":"Remembrance follows established forms; assigning a special virtue to an invented repetition count requires evidence.","refs":["F","I"]},"4-3":{"ar":"التفكر في معاني الأسماء الحسنى يربط العلم بالإيمان والعبادة، مع الرجوع في معاني كل اسم إلى النصوص والشروح الموثقة.","en":"Contemplating the Names connects knowledge with faith and worship, while their meanings should remain anchored in scriptural and scholarly sources.","refs":["W","I"]}};
Object.assign(messages.ar,{"aboutNav":"عن الأسماء","eyebrow":"معرفةٌ وتأملٌ في أسماء الله الحسنى","navNote":"اختر أي اسم لقراءة معناه المختصر، والانتقال إلى مصادره ومباحثه المرتبطة.","aboutBody":"مساحة للتعرّف على أسماء الله الحسنى ودلالاتها من خلال نوافذ تفاعلية. تجد في صفحات القراءة مداخل موجزة وروابط إلى مصادر علمية منشورة.","chaptersIntro":"خمسة أبواب تجمع شروح الأسماء، والمسائل المتعلقة بها، والتأمل في معانيها، مع إحالات إلى المصادر.","chapterPending":"تصفح الموضوعات","chapter1Description":"مداخل مختصرة لمعاني الأسماء، مع الرجوع إلى أصل الشرح في المصادر.","chapter2Description":"مسائل مختارة مرتبطة بفتاوى منشورة يُرجع إليها في سياقها الكامل.","chapter3Description":"قراءة منهجية في التعامل مع الأسماء الحسنى ودلالاتها.","chapter4Description":"معرفة الأسماء والدعاء بها وتأمل معانيها.","chapter5Description":"أصول ومسائل في علم الأسماء الحسنى.","chapterNoPublished":"افتح أحد العناوين لقراءة ملخص ومراجع.","sourcesHeading":"المصادر والمنهج","sourcesBody":"تستند المداخل المختصرة إلى مقالات منشورة في إسلام ويب وطريق الإسلام. روابط النصوص الأصلية مرفقة داخل صفحات القراءة؛ والمادة المعروضة تلخيص تحريري وليست نقلاً حرفياً أو فتوى مستقلة.","editorialPathTitle":"من قراءة الاسم إلى معناه","editorialPathIntro":"ابدأ بالاسم، وتأمل معناه، ثم طالع المصدر الأصلي للتوسع والتوثق.","editorialStage1":"اختر اسماً","editorialStage2":"تعرّف على معناه","editorialStage3":"اقرأ الدليل","editorialStage4":"ارجع إلى المصدر","disclosure":"الأسماء الحسنى لا تنحصر في قائمة واحدة متفق على ترتيبها؛ وهي تؤخذ من القرآن والسنة. المداخل المنشورة هنا موجزات تحريرية تستند إلى مراجعها المشار إليها، وليست بديلاً عن الرجوع للمصادر.","readerUnapproved":"من معاني الأسماء الحسنى","readerPrivate":"قراءة مختصرة مع روابط المصادر","readerSummaryTitle":"معنى الاسم","readerSummaryEmpty":"مدخل إلى معنى الاسم مع مصادر القراءة.","readerExplainTitle":"قراءة في المعنى","readerExplainEmpty":"اقرأ المعنى في سياق الآيات والمصادر المرتبطة به.","readerEvidenceTitle":"المصادر والشواهد","readerEvidenceEmpty":"استكشف المصادر المرتبطة بهذا الاسم.","readerRelatedEmpty":"تعرّف على المباحث العامة التي تساعد على فهم الأسماء الحسنى.","readerOpenTopic":"اقرأ في المباحث العامة ↗","readerEditorialPending":"ارجع إلى المصدر الأصلي للتفصيل والتحقق.","readerFieldNotEntered":"انظر الروابط أدناه","readerEvidencePolicy":"روابط لمصادر القراءة الأساسية؛ الملخصات صياغة مستقلة.","readerSlotPending":"انظر معنى الاسم","readerRelatedTitle":"للتوسع في القراءة","review":"للتوسع والتوثق، طالع المصدر الأصلي المشار إليه. اختلاف العلماء في تعيين بعض الأسماء وترتيبها محفوظ.","topicSheetLabel":"مكتبة المباحث","topicStatus":"قراءة في الأسماء الحسنى","topicNotPublished":"روابط إلى المراجع الأصلية","topicTabOverview":"مقدمة المبحث","topicTabSources":"مراجع المبحث","topicTabEditorial":"للتوسع","topicOverviewEmpty":"قراءة موجزة تفتح الطريق إلى المصادر المرتبطة بالموضوع.","topicSourceEmpty":"المراجع الأصلية متاحة بروابط مباشرة أدناه.","topicEditorialTitle":"اقرأ المزيد","topicEditorialEmpty":"تحتوي المصادر المرتبطة على تفصيل الموضوع وأدلته في سياقه الأصلي.","topicReviewerLabel":"مرجع القراءة","topicReviewerEmpty":"المصادر أدناه","topicVersionLabel":"لمزيد من التفاصيل","topicVersionEmpty":"اقرأ المقال الأصلي","readingStructureTitle":"ابدأ القراءة","readingStructure1":"01 · معنى الاسم","readingStructure2":"02 · شرح موجز","readingStructure3":"03 · المصدر","readingStructure4":"04 · مباحث مرتبطة","navDesc":"من 01 إلى 99، اسمٌ بعد اسم","modalType":"القراءة في اسم من أسماء الله","helpMsg":"اسحب المصفوفة واستعمل التكبير، ثم اضغط أي اسم لقراءة معناه.","sourcesLabel":"المراجع","aboutLabel":"عن الموقع"});
Object.assign(messages.en,{"aboutNav":"About the Names","eyebrow":"Learning and reflection on the Divine Names","navNote":"Choose a Name to read a short explanation and explore the original sources.","aboutBody":"An interactive journey through the Most Beautiful Names, with concise meanings and links to published scholarly resources.","chaptersIntro":"Five pathways explore meanings, questions, spiritual reflection, and reference articles.","chapterPending":"Browse topics","chapter1Description":"Concise introductions with original references.","chapter2Description":"Selected questions linked to full published fatwas.","chapter3Description":"A methodological approach to understanding the Names.","chapter4Description":"Learning the Names, invoking them, and contemplating their meaning.","chapter5Description":"Foundational studies and questions about the Divine Names.","chapterNoPublished":"Open a topic to read more and explore its sources.","sourcesHeading":"Sources and method","sourcesBody":"The concise entries draw on published articles from Islamweb and Islamway. Every entry links to its original source; the summaries are editorial paraphrases, not verbatim articles or independent fatwas.","editorialPathTitle":"From each Name to its meaning","editorialPathIntro":"Explore a Name, understand its meaning, then open the original reference for fuller context.","editorialStage1":"Choose a Name","editorialStage2":"Discover its meaning","editorialStage3":"Explore the evidence","editorialStage4":"Read the source","disclosure":"There is no single universally agreed ordering or exhaustive list of the Divine Names. Names are established through the Qur'an and Sunnah. These concise notes link to their original references.","readerUnapproved":"Reading the Divine Names","readerPrivate":"Concise notes with source links","readerSummaryTitle":"Meaning of the Name","readerSummaryEmpty":"An introduction with links to the sources.","readerExplainTitle":"A closer look","readerExplainEmpty":"Read the Name in its scriptural and scholarly context.","readerEvidenceTitle":"Sources and references","readerEvidenceEmpty":"Explore the original references for this Name.","readerRelatedEmpty":"Explore the general studies that help explain the Divine Names.","readerOpenTopic":"Explore general studies ↗","readerEditorialPending":"Consult the original article for fuller context.","readerFieldNotEntered":"See the references below","readerEvidencePolicy":"Source links accompany independently written summaries.","readerSlotPending":"Explore the meaning","readerRelatedTitle":"Further reading","review":"For deeper study and verification, consult the original sources. Scholars differ on the enumeration and ordering of some Names.","topicSheetLabel":"Studies and themes","topicStatus":"Read about the Divine Names","topicNotPublished":"Linked to original references","topicTabOverview":"Introduction","topicTabSources":"References","topicTabEditorial":"Further reading","topicOverviewEmpty":"A short introduction to the theme and related sources.","topicSourceEmpty":"Open the original references below.","topicEditorialTitle":"Keep reading","topicEditorialEmpty":"The references explore the theme and its evidence in context.","topicReviewerLabel":"Reference","topicReviewerEmpty":"See links","topicVersionLabel":"Full explanation","topicVersionEmpty":"Open source","readingStructureTitle":"Start exploring","readingStructure1":"01 · Brief meaning","readingStructure2":"02 · Explanation","readingStructure3":"03 · Source","readingStructure4":"04 · Related studies","modalType":"Reading the Divine Names","aboutLabel":"About the project"});
const INDEX=new Map(entries.map(([n,ar,en,src,verse])=>[n,{ar,en,src,verse}]));
const $id=id=>document.getElementById(id);
const getLang=()=>state.lang==='ar'?'ar':'en';
function block(el,key){let holder=el.querySelector('.source-reading');if(!holder){holder=document.createElement('div');holder.className='source-reading';el.append(holder)}holder.replaceChildren();return holder;}
function textEl(tag,value,klass){const el=document.createElement(tag);if(klass)el.className=klass;el.textContent=value;return el;}
function sourceLink(code){const s=BIB[code];if(!s)return null;const a=document.createElement('a');a.href=s.url;a.target='_blank';a.rel='noopener noreferrer';a.className='living-reference';a.textContent=(getLang()==='ar'?s.ar:s.en)+' ↗';return a;}
function showLinks(holder,refs){for(const code of [...new Set(refs)]){const a=sourceLink(code);if(a)holder.append(a)}}
function nameContent(){
const i=state.selected+1,entry=INDEX.get(i),lang=getLang();
const summary=block($id('readerPanel-summary'),'summary');
const description=block($id('readerPanel-explanation'),'explanation');
const evidence=block($id('readerPanel-evidence'),'evidence');
const related=block($id('readerPanel-related'),'related');
const title=names[i-1][lang==='ar'?'ar':'en'];
const excerpt=entry?(lang==='ar'?entry.ar:entry.en):(lang==='ar'?'للتعرّف على هذا الاسم في سياق الأسماء الحسنى، ابدأ بالمصادر العامة وتفاصيل الاستدلال الواردة فيها.':'For this Name, begin with the general references and read the underlying evidence in context.');
summary.append(textEl('h4',title),textEl('p',excerpt));
description.append(textEl('p',entry?(lang==='ar'?'تأمل معنى الاسم وعلاقته بما ورد في الكتاب والسنة، ثم اقرأ الشرح الأصلي عبر الرابط للحصول على السياق الكامل.':'Explore the Name through scripture and follow the original article for full context.'):(lang==='ar'?'لم يُدرج هنا شرح مستقل لهذا الاسم؛ تُظهر المراجع العامة اختلاف العلماء في تعيين بعض الأسماء وترتيبها.':'A separate explanation is not included here. The general references explain scholarly differences over enumeration and ordering.')));
const origin=entry?[entry.src,'E']:['E','I'];
if(entry?.verse)evidence.append(textEl('p',(lang==='ar'?'موضع قرآني للقراءة: ':'Suggested Qur’anic passage: ')+entry.verse,'verse-note'));
evidence.append(textEl('h4',lang==='ar'?'اقرأ النص الكامل في المصدر':'Read the full source'));
showLinks(evidence,origin);
related.append(textEl('p',lang==='ar'?'يمكنك التوسع في معنى الإحصاء والدعاء بالأسماء وطريقة إثباتها.':'Explore the meaning of enumerating, invoking and establishing the Divine Names.'));
showLinks(related,['I','H']);
}
function topicContent(){
if(!topicContext)return;
const key=topicContext.chapter+'-'+topicContext.index,topic=TOPICS[key],lang=getLang();
for(const panel of ['overview','references','editorial'])block($id('topicPanel-'+panel),'topic');
const intro=block($id('topicPanel-overview'));
intro.append(textEl('p',topic?topic[lang]:(lang==='ar'?'هذا الموضوع جزء من أبواب دراسة الأسماء الحسنى، ويمكن البدء بالمراجع العامة ثم التوسع بحسب المسألة.':'This study is part of a wider introduction to the Names. Begin with the general source articles.')));
const references=topic?topic.refs:['I','E'];
showLinks(block($id('topicPanel-references')),references);
const further=block($id('topicPanel-editorial'));
further.append(textEl('p',lang==='ar'?'القراءة الكاملة في المراجع الأصلية أفضل من الاقتصار على المختصرات.':'For the full context, consult the original articles.'));
showLinks(further,references);
}
const prevOpen=openName;openName=function(i,updateURL=true){prevOpen(i,updateURL);nameContent();};
const prevUpdate=updateTopicText;updateTopicText=function(){prevUpdate();topicContent();};
const prevSetLang=setLang;setLang=function(lang){prevSetLang(lang);document.title=lang==='ar'?'أسماء الله الحسنى | المعاني والمصادر':'The Most Beautiful Names | Meanings and sources';if($id('detail').open)nameContent();if($id('topicReader').open)topicContent();updateShareLanguage(lang);};
const style=document.createElement('style');style.textContent=`
.source-reading{display:grid;gap:12px;margin:12px 0 18px;text-align:start}.source-reading h4{font-size:clamp(16px,2.2vw,21px);font-weight:650;line-height:1.8;color:#305b4b;margin:0}.source-reading p{font-size:clamp(13px,1.4vw,15px);line-height:2.05;color:#4b6b5b;margin:0}.source-reading .verse-note{color:#376953;background:rgba(225,240,229,.52);padding:11px 14px;border-radius:12px}.source-reading .living-reference{display:block;width:fit-content;max-width:100%;overflow-wrap:anywhere;color:#356e56;background:#eff6ef;border:1px solid #d1e2d5;border-radius:11px;padding:10px 14px;text-decoration:none;font-size:12px;line-height:1.8}.source-reading .living-reference:hover{background:#e1f0e5}.source-reading .living-reference:focus-visible{outline:3px solid #478f7a;outline-offset:2px}
.reader-panel > .reader-empty,.reader-panel > .reader-two-cols,.reader-panel > .reader-statusline,.reader-panel > .reader-source-fields,.reader-panel > .reader-small{display:none}
.topic-panel > p[data-i18n],.topic-panel > .reader-two-cols,.topic-panel > .reader-source-fields{display:none}
.editorial-path,.chapter-availability{display:none!important}
.reader-edition{opacity:.78}.reader-panel{min-height:195px}
.reader-share-btn{flex-shrink:0;border:1px solid #c3d7c8;border-radius:999px;background:#edf6ee;color:#315f4a;padding:8px 13px;font-family:inherit;font-size:12px;cursor:pointer;line-height:1.6}
.reader-share-btn:hover{background:#e0f0e5}
.reader-share-btn:focus-visible{outline:3px solid #468b75;outline-offset:3px}
#detail .reading-utilities,.topic-subhead{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.reader-share-feedback{font-size:12px;line-height:1.8;overflow-wrap:anywhere;color:#35664e;margin:7px 0}

`;document.head.append(style);
/* Full reference details now live on the dedicated /Asmaa/updates page. */
document.querySelectorAll('[data-i18n="chapterPending"]').forEach(el=>el.textContent=messages[getLang()].chapterPending);

/* V8.6: editorial homepage labels only; the spatial matrix, gallery and reader remain unchanged. */
Object.assign(messages.ar,{
 discoverLabel:"حقيقة الإلحاد في الأسماء",
 discoverHeading:"ما معنى الإلحاد في أسماء الله؟",
 discoverBody:"الإلحاد في هذا الباب هو الميل بأسماء الله أو معانيها عمّا ثبت لها في النصوص؛ ولا يُقصد به هنا مجرد إنكار وجود الله.",
 ilhad1Title:"المعنى والحدود",ilhad1Body:"العدول بأسماء الله أو دلالاتها عن المعنى الحق الذي جاءت به النصوص.",
 ilhad2Title:"من صور الإلحاد",ilhad2Body:"مثل تسمية الله بما لم يسمِّ به نفسه، أو العدول بمعاني أسمائه عمّا تدل عليه.",
 ilhad3Title:"الآية الجامعة",ilhad3Body:"﴿وَلِلَّهِ الْأَسْمَاءُ الْحُسْنَىٰ فَادْعُوهُ بِهَا وَذَرُوا الَّذِينَ يُلْحِدُونَ فِي أَسْمَائِهِ﴾ [الأعراف: 180].",
 readStudy:"اقرأ المبحث ↗",readOriginal:"اقرأ المصدر الأصلي ↗",
 guideNav:"التأمل والعمل",guideLabel:"من المعرفة إلى العمل",
 guideHeading:"معرفة الاسم بداية التأمل.",
 guideBody:"تتصل معرفة الأسماء الحسنى بفهم معانيها والدعاء بها والتفكر في آثارها. وهذه مسارات مختارة من باب الجانب العملي والروحي.",
 practice1Title:"الحفظ والفهم",practice1Body:"تعلّم الأسماء وتأمل دلالاتها، مع الرجوع إلى الآيات والمراجع المرتبطة بها.",
 practice2Title:"الدعاء بالأسماء",practice2Body:"الدعاء بها امتثالًا لقوله تعالى: ﴿وَلِلَّهِ الْأَسْمَاءُ الْحُسْنَىٰ فَادْعُوهُ بِهَا﴾.",
 practice3Title:"الذكر",practice3Body:"استحضار أسماء الله في الذكر المشروع دون تخصيص أعداد أو فضائل بلا دليل.",
 practice4Title:"التفكر والتأمل",practice4Body:"التدبر في معاني الأسماء وعلاقتها بالإيمان والعبادة والسلوك.",
 sourcesLabel:"المصادر والمنهج",sourcesHeading:"اقرأ المعنى، ثم ارجع إلى أصله.",
 sourcesBody:"مداخل مختصرة للتعرّف على الأسماء الحسنى؛ تجد النصوص الأصلية وتفاصيل المنهج والمراجع في صفحة مستقلة.",
 sourceDetails:"تعرّف على المصادر والمنهج ↗"
});
Object.assign(messages.en,{
 discoverLabel:"Ilhad concerning the Names",discoverHeading:"What does deviation concerning the Divine Names mean?",
 discoverBody:"In this context, ilhad means departing from what has been established regarding Allah’s Names or their meanings; it does not merely mean denying God’s existence.",
 ilhad1Title:"Meaning and scope",ilhad1Body:"Departing from the established meanings and implications of the Divine Names.",
 ilhad2Title:"Forms of deviation",ilhad2Body:"For example, assigning Names without revelation or distorting their meanings.",
 ilhad3Title:"The Qur’anic basis",ilhad3Body:"Qur’an 7:180 calls believers to invoke Allah by His Most Beautiful Names and warns against deviation concerning them.",
 readStudy:"Read the study ↗",readOriginal:"Read the original source ↗",
 guideNav:"Reflection and practice",guideLabel:"From understanding to practice",
 guideHeading:"Knowing a Name begins reflection.",
 guideBody:"The study of the Divine Names involves understanding their meanings, invoking Allah by them, and reflecting on them. These themes come from the practical and spiritual studies.",
 practice1Title:"Learning and understanding",practice1Body:"Learn the Names and their meanings through the cited passages and references.",
 practice2Title:"Invoking by the Names",practice2Body:"Qur’an 7:180 calls believers to invoke Allah by His Most Beautiful Names.",
 practice3Title:"Remembrance",practice3Body:"Remember Allah through established forms, without unsupported fixed counts or promised rewards.",
 practice4Title:"Contemplation",practice4Body:"Reflect on the meanings of the Names and their relationship with faith, worship and conduct.",
 sourcesLabel:"Sources and method",sourcesHeading:"Begin with the meaning. Explore its origin.",
 sourcesBody:"Brief introductions to the Divine Names, with original references and details of our approach on a separate page.",
 sourceDetails:"Explore sources and methodology ↗"
});
document.querySelectorAll('[data-go-topic]').forEach(b=>{
 b.addEventListener('click',()=>{const p=b.getAttribute('data-go-topic').split(':').map(Number);const returnTo='#'+(b.closest('.story-section')?.id||'chapters');showTopic(p[0],p[1]);topicReturnHash=returnTo;});
});


/* Reader deep links: the parent /Asmaa page parses and validates these parameters.
   All controls are client-side; no analytics, external service or editorial DB is touched. */
function readerShareLink(kind){
 const url=new URL('/Asmaa',location.origin);
 const lang=getLang();
 if(kind==='name')url.searchParams.set('name',String(state.selected+1));
 if(kind==='topic'&&topicContext)url.searchParams.set('topic',topicContext.chapter+'-'+(topicContext.index+1));
 if(lang==='en')url.searchParams.set('lang','en');
 return url.href;
}
let shareFeedback;
function copyReadingLink(kind){
 const value=readerShareLink(kind),isAr=getLang()==='ar';
 const notify=(ok)=>{
   if(!shareFeedback)return;
   shareFeedback.textContent=ok?(isAr?'تم نسخ رابط القراءة':'Reading link copied'):(isAr?'تعذر النسخ التلقائي. انسخ الرابط: ':'Copy this link: ')+(!ok?value:'');
   shareFeedback.title=ok?'':value;
 };
 (async()=>{
   let copied=false;
   try{if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(value);copied=true;}}catch{}
   if(!copied){
     const field=document.createElement('textarea');
     field.value=value;field.setAttribute('aria-label',isAr?'رابط القراءة':'Reading link');
     field.style.cssText='position:fixed;inset-inline-start:-9999px;top:0;';
     document.body.append(field);field.select();
     try{copied=document.execCommand('copy');}catch{}
     field.remove();
   }
   notify(copied);
 })();
}
function makeShareButton(kind){
 const btn=document.createElement('button');
 btn.type='button';btn.className='reader-share-btn';
 btn.dataset.shareKind=kind;
 btn.addEventListener('click',()=>copyReadingLink(kind));
 return btn;
}
function updateShareLanguage(lang){
 const ar=lang==='ar';
 document.querySelectorAll('.reader-share-btn').forEach(b=>{
   b.textContent=ar?'نسخ رابط القراءة ↗':'Copy reading link ↗';
   b.setAttribute('aria-label',ar?'نسخ رابط هذه القراءة':'Copy link to this reading');
 });
 const foot=document.querySelector('.stagefoot span:last-child');
 if(foot)foot.textContent=ar?'الأسماء الحسنى · المعاني والمصادر':'THE BEAUTIFUL NAMES · MEANINGS & SOURCES';
}
function setupShareControls(){
 const util=document.querySelector('#detail .reading-utilities');
 const topicBar=document.querySelector('#topicReader .topic-subhead');
 if(!util||!topicBar)return;
 util.append(makeShareButton('name'));
 topicBar.append(makeShareButton('topic'));
 shareFeedback=document.createElement('div');shareFeedback.className='reader-share-feedback';
 shareFeedback.setAttribute('role','status');shareFeedback.setAttribute('aria-live','polite');
 document.querySelector('#detail .dialog-content')?.append(shareFeedback);
 const topicFeedback=document.createElement('div');topicFeedback.className='reader-share-feedback';
 topicFeedback.setAttribute('role','status');topicFeedback.setAttribute('aria-live','polite');
 topicBar.after(topicFeedback);
 document.querySelectorAll('.reader-share-btn').forEach(b=>b.addEventListener('click',()=>{
   shareFeedback=b.dataset.shareKind==='name'?shareFeedback:topicFeedback;
   shareFeedback.textContent='';
 }));
}

prevSetLang(state.lang);
setupShareControls();
const requestedLanguage=new URLSearchParams(location.search).get('lang');
if(requestedLanguage==='en'&&getLang()!=='en')setLang('en');
else updateShareLanguage(getLang());
if($id('detail').open)nameContent();
if($id('topicReader').open)topicContent();
})();