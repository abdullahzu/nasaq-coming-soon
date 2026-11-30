export type CampaignLanguage = 'en' | 'ar'

export const copy = {
  en: {
    title: 'Commercial kitchen planning, equipment review & MEP | NASAQ',
    description: 'Plan your commercial kitchen around your menu and available space. NASAQ reviews the equipment against your workflow and maps its connections from the approved layout.',
    skip: 'Skip to content', home: 'NASAQ home', nav: 'Page navigation', scope: 'Service scope', example: 'Drawing example',
    discuss: 'Discuss your project', other: 'العربية', kicker: 'Commercial kitchen planning',
    h1: 'Design the kitchen', accent: 'around the menu.',
    intro: 'We turn your concept and floor area into a kitchen layout, check the equipment against the way you serve, and map its connections once you approve the plan.',
    heroAlt: 'Stone bakery counter with an espresso machine and pastry display facing an open stainless-steel kitchen.',
    caption: 'Bakery & coffee counter', concept: 'Concept visual',
    scopeKicker: 'What you receive', scopeHeading: 'From floor plan to connection points.',
    stages: [
      { tag: 'GA', name: 'General arrangement', question: 'How will the team work in this space?', body: 'We map receiving, storage, prep, cooking, service and dish return against your menu, service model and measured site. Doors, columns and fixed services shape the layout.', output: 'A dimensioned layout with work zones, equipment positions and circulation routes for your review.' },
      { tag: 'EQ', name: 'Equipment verification', question: 'Will each station handle peak service?', body: 'We check your proposed and retained equipment against batch sizes, peak orders, footprint, door swings, cleaning access and manufacturer data. You see which items fit and which need a decision.', output: 'A tagged equipment schedule showing the proposed model, review outcome and open supplier questions.' },
      { tag: 'MEP', name: 'MEP coordination', question: 'What does each approved item need on site?', body: 'After you approve the GA and confirm the models, we mark power, water, drainage, gas and ventilation interfaces where applicable. Each point refers back to the same equipment tag.', output: 'An equipment connection plan and utility schedule for your project’s mechanical, electrical and plumbing engineers.' }
    ],
    outputLabel: 'Your deliverable',
    exampleKicker: 'Drawing example', exampleHeading: 'Follow one oven through the drawings.',
    exampleIntro: 'In this illustrative bakery café, B1 identifies the same combi oven in all three views. Select a layer to see what changes.',
    layerLabel: 'Drawing layer', sheet: 'Bakery café', drawingNote: 'Illustrative plan · Not to scale', fullDrawing: 'Open full-size drawing',
    layerCopy: [
      { label:'Flow', head:'Where the oven belongs', body:'Trace a tray from receiving to prep, through the oven and on to pickup. The team can review the working route before fixing the equipment positions.', alt:'Bakery café plan showing the route from receiving to prep, oven B1 and customer pickup.'},
      { label:'Equipment', head:'What to check before ordering', body:'For B1, compare tray size and batches per hour with the proposed oven. Check its footprint, door swing and service access against the plan.', alt:'The same plan highlights combi oven B1 and identifies its position beside the prep station.'},
      { label:'MEP', head:'Which connections follow the oven', body:'Power, water and drainage are marked for B1 in this example. The final model’s installation sheet sets the actual loads, connection sizes and positions.', alt:'The B1 oven position with distinct E, W and D symbols for example power, water and drain connections.'}
    ],
    handover: 'Engineering handoff', handoverBody: 'NASAQ identifies what the foodservice equipment requires and where it connects. Your appointed engineers size and route the building systems and coordinate authority submissions under their agreed scope.',
    briefKicker: 'Start a project', briefHead: 'What are you planning to serve?', briefText: 'A menu draft and a measured floor plan are enough to start the conversation. If you have them, include your busiest-hour estimate, equipment list and any landlord restrictions.',
    contactLabel: 'Open the project enquiry form', email: 'Email your brief', subject: 'GA + MEP project brief', emailBody:'Project and city:\nMenu and service model:\nAvailable area or floor plan:\nPeak service estimate:\nExisting equipment and site constraints:',
    note: 'We confirm the scope, fees, review rounds and delivery dates in your project proposal.', footer:'Foodservice Design & Advisory', privacy:'Privacy', allServices:'All NASAQ services',
  },
  ar: {
    title: 'تخطيط المطابخ التجارية ومراجعة المعدات وتنسيق التوصيلات | نَسَق',
    description: 'نخطط مطبخك التجاري وفق قائمة الطعام والمساحة المتاحة، ونراجع ملاءمة المعدات للتشغيل، ثم نحدد توصيلاتها بناءً على المخطط المعتمد.',
    skip: 'انتقل إلى المحتوى', home: 'الرئيسية | نَسَق', nav: 'التنقل في الصفحة', scope: 'نطاق الخدمة', example: 'مثال توضيحي',
    discuss: 'ناقش مشروعك', other: 'English', kicker: 'تخطيط المطابخ التجارية',
    h1: 'نصمّم المطبخ', accent: 'انطلاقًا من القائمة.',
    intro: 'نحوّل فكرة مشروعك ومساحته إلى مخطط مطبخ، ونراجع المعدات وفق طريقة التحضير والخدمة. بعد اعتمادك للمخطط، نحدّد توصيلات كل معدّة.',
    heroAlt: 'كاونتر مخبز حجري مع آلة قهوة وواجهة عرض معجنات أمام مطبخ تحضير مفتوح من الستانلس ستيل.',
    caption: 'كاونتر مخبز ومقهى', concept: 'تصوّر تصميمي',
    scopeKicker: 'مخرجات الخدمة', scopeHeading: 'من توزيع المساحة إلى نقاط التوصيل.',
    stages: [
      { tag: 'GA', name: 'المخطط العام', question: 'كيف سيعمل فريقك داخل هذه المساحة؟', body: 'نوزّع مناطق الاستلام والتخزين والتحضير والطهي والتقديم وإرجاع الأواني وفق قائمة الطعام ونمط الخدمة وأبعاد الموقع. ونأخذ في الحسبان الأبواب والأعمدة ونقاط الخدمات الثابتة.', output: 'مخطط بالأبعاد يوضح مناطق العمل ومواقع المعدات ومسارات الحركة، ويُعرض عليك للمراجعة والاعتماد.' },
      { tag: 'EQ', name: 'مراجعة اختيار المعدات', question: 'هل تستوعب كل محطة طلبات وقت الذروة؟', body: 'نراجع المعدات المقترحة والقائمة وفق حجم الدفعات وعدد الطلبات وأبعاد المعدّة ومساحة فتح أبوابها وتنظيفها وصيانتها، بالرجوع إلى بيانات المصنّع.', output: 'جدول معدات مرمّز يبيّن الطراز المقترح ونتيجة مراجعته والنقاط التي تحتاج إلى تأكيد المورّد.' },
      { tag: 'MEP', name: 'تنسيق توصيلات المعدات', question: 'ما التوصيلات التي تحتاجها كل معدّة في الموقع؟', body: 'بعد اعتماد المخطط العام وتأكيد الطرازات، نحدّد نقاط الكهرباء والمياه والصرف والغاز ومتطلبات التهوية بحسب الحاجة. وترتبط كل نقطة برمز المعدّة على المخطط.', output: 'مخطط لنقاط التوصيل وجدول بمتطلبات المعدات يُسلّمان إلى فريق الأعمال الميكانيكية والكهربائية والصحية في مشروعك.' }
    ],
    outputLabel: 'ما تستلمه',
    exampleKicker: 'مثال توضيحي', exampleHeading: 'تتبّع فرنًا واحدًا عبر المخططات.',
    exampleIntro: 'في مثال المخبز والمقهى، يشير الرمز B1 إلى فرن الكومبي نفسه في المخططات الثلاثة. اختر طبقة لرؤية التفاصيل.',
    layerLabel: 'طبقة المخطط', sheet: 'مخبز ومقهى', drawingNote: 'رسم توضيحي، وليس على مقياس رسم', fullDrawing: 'افتح الرسم بالحجم الكامل',
    layerCopy: [
      { label:'الحركة', head:'أين نضع الفرن؟', body:'تتبّع مسار الصينية من الاستلام إلى التحضير، ثم إلى الفرن ونقطة التسليم. يراجع الفريق هذا المسار قبل تثبيت مواقع المعدات.', alt:'مخطط يبيّن مسار الإنتاج من الاستلام إلى التحضير ثم الفرن B1 ونقطة تسليم الطلبات.'},
      { label:'المعدات', head:'ماذا نراجع قبل الشراء؟', body:'للفرن B1، نقارن مقاس الصواني وعدد الدفعات المطلوبة في الساعة بقدرة الطراز المقترح، ثم نتحقق من أبعاده ومساحة فتح الباب والوصول للصيانة.', alt:'المخطط نفسه يبرز فرن الكومبي B1 وموقعه بجوار محطة التحضير.'},
      { label:'التوصيلات', head:'ما الذي يحتاجه الفرن في الموقع؟', body:'يبيّن المثال توصيلات الكهرباء والمياه والصرف للفرن B1. وتُحدَّد الأحمال الفعلية ومقاسات التوصيلات ومواقعها من دليل تركيب الطراز المعتمد.', alt:'موقع الفرن B1 مع ثلاثة رموز مختلفة لنقاط الكهرباء والمياه والصرف التوضيحية.'}
    ],
    handover: 'التسليم للفريق الهندسي', handoverBody: 'تحدّد نَسَق احتياجات معدات المطبخ ومواقع توصيلها. ويتولى مهندسو المشروع حساب سعات أنظمة المبنى وتصميم مساراتها وتنسيق متطلبات الجهات المختصة ضمن نطاق عملهم المتفق عليه.',
    briefKicker: 'ابدأ مشروعك', briefHead: 'ماذا ستقدّم لعملائك؟', briefText: 'تكفينا مسودة قائمة الطعام ومخطط بأبعاد المساحة لبدء النقاش. إذا توفرت لديك معلومات عن الطلب وقت الذروة أو المعدات القائمة أو اشتراطات المالك، فأرفقها مع نبذة المشروع.',
    contactLabel: 'افتح نموذج مناقشة المشروع', email: 'أرسل نبذة بالبريد', subject: 'استفسار عن تخطيط المطبخ وتنسيق التوصيلات', emailBody:'اسم المشروع والمدينة:\nقائمة الطعام ونمط الخدمة:\nالمساحة أو مخطط الموقع:\nالطلب وقت الذروة:\nالمعدات القائمة وقيود الموقع:',
    note: 'نحدّد معك نطاق العمل والأتعاب وجولات المراجعة ومواعيد التسليم في عرض المشروع.', footer:'تصميم واستشارات مرافق الأغذية والمشروبات', privacy:'الخصوصية', allServices:'جميع خدمات نَسَق',
  },
}
