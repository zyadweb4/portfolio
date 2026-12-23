import { HD } from './hd.js?v=8';
// All portfolio content in one place. Pages read from here.

export const LOCS = {
  makadi:   { lon: 33.89, lat: 26.99, name: 'مكادي', sub: 'RED SEA' },
  hurghada: { lon: 33.81, lat: 27.26, name: 'الغردقة', sub: 'SMART CITY' },
  oct6:     { lon: 30.93, lat: 29.96, name: '6 أكتوبر', sub: 'GIZA' },
  kafr:     { lon: 30.13, lat: 31.13, name: 'كفر الدوار', sub: 'HOME BASE' },
};

export const CV = {
  gis: 'cv/Zyad_Mohamed_Abdelfattah_GIS_CV.pdf',
  qa: 'cv/Zyad_Mohamed_Abdelfattah_QA_Engineer_CV.pdf',
  data: 'cv/Zyad_Mohamed_Abdelfattah_Data_Entry_CV.pdf',
};

const s = (...a) => a; // sheet list helper

export const PROJECTS = [
  // ---------- GIS ----------
  { id: 'geopilot', track: 'gis', c: 'GIS', tag: 'GIS · DEV', t: 'GeoPilot', img: 'proj-geopilot', sheets: s('geopilot-project-data', 'geopilot-flood-risk', 'geopilot-subdivision', 'geopilot-survey-import', 'geopilot-water-network', 'geopilot-copilot'), sheetDir: 'img', d: 'إضافتي لـ ArcGIS Pro ‏(C# / .NET مع محرك Python): حزم هيدرولوجيا ومساحة وأراضٍ وشبكات وتصميم بخطوة واحدة تكتب كود ArcPy حقيقيًا، وقواعد Arcade تلقائية، و128 سكربت جاهز، ولوحات طباعة. الإصدار 1.2.11، 2026.', tools: 'ArcGIS Pro SDK · C# · ArcPy · Arcade', loc: 'kafr', b: 'v1.2.11', home: 1 },
  { id: 'toolkit', track: 'gis', c: 'GIS', tag: 'GIS · PYTHON', t: 'gis-survey-toolkit', img: 'gh-gis-survey-toolkit', d: 'أداة مفتوحة المصدر بلغة Python: نقاط الرفع من التوتال ستيشن أو GPS تتحول إلى GeoJSON وKML لـ ArcGIS Pro وQGIS وGoogle Earth، مع تحويل UTM ↔ WGS 84 ومساحة القطع بالفدان واختبارات آلية.', tools: 'Python · pyproj · pytest · GitHub Actions', link: 'https://github.com/zyadweb4/gis-survey-toolkit', b: 'مفتوح المصدر', home: 1 },
  { id: 'twin', track: 'gis', c: 'GIS', tag: 'GIS', t: 'النموذج الرقمي المتكامل لمكادي', img: 'gis-digitaltwin-1', sheets: s('gis-digitaltwin-1', 'gis-digitaltwin-2'), d: 'نموذج GIS متكامل لمنطقة مكادي مبني على أكثر من 61 ألف نقطة رفع، يضم طبقات التضاريس والطرق والمياه والكهرباء والصرف الصحي، مع لوحة بيانات للمخرجات التحليلية. جزء من مشروع التخرج.', tools: 'ArcGIS Pro · geodatabase · dashboards', loc: 'makadi', b: '61K نقطة', home: 1 },
  { id: 'hydro', track: 'gis', c: 'GIS', tag: 'GIS', t: 'التحليل الهيدرولوجي لمكادي', img: 'gis-hydro-detail', sheets: s('gis-hydro-detail', 'gis-hydro-overview'), d: 'تحديد أحواض التصريف وشبكات المجاري المائية واتجاهات الجريان والسريان السطحي، مع نمذجة الارتفاعات لتقييم مخاطر السيول.', tools: 'ArcGIS Pro · Spatial Analyst · DEM', loc: 'makadi', home: 1 },
  { id: 'topo', track: 'gis', c: 'GIS', tag: 'GIS', t: 'التحليل الطبوغرافي', img: 'gis-topographic', sheets: s('gis-topographic', 'to-residential-1'), d: 'نماذج الارتفاع الرقمية والانحدار والتظليل واتجاه الانحدار، وحساب أحجام الحفر والردم، وتحليل مجال الرؤية لدعم التخطيط الهندسي.', tools: 'ArcGIS Pro · 3D Analyst · DEM', loc: 'makadi', home: 1 },
  { id: 'utility', track: 'gis', c: 'GIS', tag: 'GIS · PYTHON', t: 'فحص شبكات المرافق بلغة Python', img: 'gis-utility-network', sheets: s('gis-utility-network', 'gis-spatial-flow'), d: 'رصد شبكات المياه والصرف والكهرباء والغاز والاتصالات وتصنيفها، ثم التحقق من الاتصال وجودة البيانات، بأتمتة كاملة عبر Python وArcPy.', tools: 'Python · ArcPy', loc: 'makadi', home: 1 },
  { id: 'service', track: 'gis', c: 'GIS', tag: 'GIS', t: 'نطاقات خدمة المستشفيات والمناطق الترفيهية', img: 'gis-network-service', sheets: s('gis-network-service', 'gis-mapsheet-hospitals', 'gis-mapsheet-recreation'), d: 'تحليل أفضل المواقع ونطاقات التغطية للمستشفيات والمناطق الترفيهية، وإخراجها على لوحات خرائط وفق الشبكة الطبوغرافية المصرية.', tools: 'ArcGIS Pro · Network Analyst' },
  { id: 'smartcity', track: 'gis', c: 'CAD', tag: 'CAD · 3D', t: 'المدينة الذكية المدعومة بالذكاء الاصطناعي في الغردقة', img: 'to-smartcity-3d', sheets: s('to-smartcity-3d'), d: 'مشروع التخرج: نمذجة البنية التحتية وشبكات الطرق على AutoCAD وCivil 3D وInfraWorks، مع مناظير ثلاثية الأبعاد على SketchUp. نال شهادة شكر وتقدير للتفوق.', tools: 'AutoCAD · Civil 3D · InfraWorks · SketchUp', loc: 'hurghada', b: 'شهادة تفوق', home: 1 },
  { id: 'sewer', track: 'gis', c: 'CAD', tag: 'CAD', t: 'شبكة الصرف ومياه الأمطار لمكادي', img: 'to-sewer-profile-1', sheets: s('to-sewer-profile-1', 'to-sewer-profile-2'), d: 'شبكة تصريف ساحلية كاملة على Civil 3D: ضبط القطاعات الطولية والعرضية، ولوحات قطاعات لكل خط توضّح مناسيب الأرض والمواسير والميول وغرف التفتيش، وجدول كميات.', tools: 'Civil 3D · BOQ', loc: 'makadi', home: 1 },
  { id: 'oct6', track: 'gis', c: 'CAD', tag: 'CAD', t: 'اللوحات التحليلية لمجمع سكني في 6 أكتوبر', img: 'gis-spatial-analysis', sheets: s('gis-spatial-analysis', 'gis-network-arcpy'), d: 'مجموعة لوحات لمجمع سكني: سطح ثلاثي الأبعاد، وخطوط كنتور، وأحواض تصريف، وانحدار، وتظليل، وخريطة حفر وردم.', tools: 'Surfer · UTM WGS84 36N', loc: 'oct6' },
  { id: 'ankh', track: 'gis', c: 'CAD', tag: 'CAD', t: 'مخطط عمراني على شكل مفتاح الحياة', img: 'to-residential-2', sheets: s('to-residential-2'), d: 'مخطط عام مبدئي على شكل مفتاح الحياة (عنخ) المصري القديم، يوازن بين الشكل وتخطيط عملي للطرق والمساحات الخضراء والمياه.', tools: 'AutoCAD' },
  { id: 'marina', track: 'gis', c: 'CAD', tag: '3D', t: 'نموذج ثلاثي الأبعاد لمارينا ومنتجع ساحلي', img: 'to-marina-aerial', sheets: s('to-marina-aerial', 'to-marina-1', 'to-marina-2', 'to-marina-render'), d: 'نمذجة ومناظير ثلاثية الأبعاد لمارينا ومنتجع ساحلي: الأرصفة والفيلات ومبنى مميز والمخطط العام.', tools: 'SketchUp', home: 1 },
  { id: 'pipes', track: 'gis', c: 'CAD', tag: '3D', t: 'نمذجة شبكات المواسير على AutoCAD', img: 'to-ankh-design', sheets: s('to-ankh-design', 'to-pipe-wireframe', 'to-pipe-network'), d: 'نمذجة ثلاثية الأبعاد للمواسير والوصلات والمحابس على AutoCAD، من الإطار السلكي حتى تحديد المسارات والتقاطعات.', tools: 'AutoCAD 3D' },

  // ---------- QA ----------
  { id: 'qapro', track: 'qa', c: 'QA', tag: 'QA · TOOL', t: 'QA Pro', img: 'cover-qa', d: 'تطبيق سطح مكتب (Electron + Playwright) يفتح أي موقع، ويشغّل 20 مجموعة اختبار آلية، ويُخرج تقريرًا بالمشكلات المكتشفة. مشروع شخصي، 2026.', tools: 'Electron · Playwright · JavaScript', b: '20 مجموعة', home: 1 },
  { id: 'playwright', track: 'qa', c: 'QA', tag: 'QA · AUTOMATION', t: 'qa-automation-playwright', img: 'gh-qa-automation-playwright', d: '15 حالة اختبار آلية بـ Playwright وTypeScript بنمط Page Objects وCI، مربوطة حالة بحالة بخطة اختبار وحالات اختبار وتقارير أخطاء.', tools: 'Playwright · TypeScript · GitHub Actions', link: 'https://github.com/zyadweb4/qa-automation-playwright', home: 1 },
  { id: 'mazayada-qa', track: 'qa', c: 'QA', tag: 'QA REPORT', t: 'منصة مزايدة للمزادات الإلكترونية', img: 'qa-mazayada-1', sheets: s('qa-mazayada-1', 'qa-mazayada-2', 'qa-mazayada-3'), d: 'جولة كاملة على الموقع العام وتصفح المزادات وفلاترها وصفحة المزايدة واللغات ولوحة التحكم وزمن الاستجابة: 51 حالة اختبار، ونسبة نجاح 87%، و13 عيبًا، و15 فحصًا ناجحًا من 22 لواجهة البرمجة. 3 ديسمبر 2026.', tools: 'Web · API · AR / EN', b: '51 حالة', home: 1 },
  { id: 'erp', track: 'qa', c: 'QA', tag: 'QA REPORT', t: 'نظام FindoGroup ERP: اختبار شامل', img: 'qa-erp-1', sheets: s('qa-erp-1', 'qa-erp-2', 'qa-erp-3'), d: 'الأقسام الثلاثة عشر لنظام تخطيط موارد المؤسسة، من المبيعات والتسويق إلى الموارد البشرية والمالية وأدوات الذكاء الاصطناعي: 82 حالة اختبار، ونسبة نجاح 86%، و19 عيبًا. 1 ديسمبر 2026.', tools: 'ERP · API · AI tools', b: '82 حالة', home: 1 },
  { id: 'erp-att', track: 'qa', c: 'QA', tag: 'QA REPORT', t: 'نظام FindoGroup ERP: الحضور والانصراف', img: 'qa-erp-att-1', sheets: s('qa-erp-att-1', 'qa-erp-att-2', 'qa-erp-att-3'), d: 'تسجيل الحضور والانصراف وحالة التأخير والتسجيل نيابة عن الموظف والإجازات وتعديل السجلات وحضور الفريق: 29 حالة اختبار، ونسبة نجاح 96%، و3 عيوب. 6 ديسمبر 2026.', tools: 'ERP · HR' },
  { id: 'amas', track: 'qa', c: 'QA', tag: 'QA REPORT', t: 'AMAS Tours: إعادة اختبار وعيوب جديدة', img: 'qa-amas-1', sheets: s('qa-amas-1', 'qa-amas-2', 'qa-amas-3'), d: 'إعادة اختبار التقرير السابق (أُصلح 15 عيبًا من 18) على 59 صفحة بالعربية والإنجليزية على سطح المكتب والموبايل، تشمل الحجز والتسجيل ومخطط الرحلات بالذكاء الاصطناعي: 25 عيبًا. 15 نوفمبر 2026.', tools: 'Web · Mobile · AR / EN', home: 1 },
  { id: 'b5-web', track: 'qa', c: 'QA', tag: 'QA REPORT', t: 'موقع B5 Hunt: اختبار شامل', img: 'qa-b5hunt-web-1', sheets: s('qa-b5hunt-web-1', 'qa-b5hunt-web-2', 'qa-b5hunt-web-3'), d: 'اختبار الموقع كاملًا بالعربية والإنجليزية بحساب اختبار حقيقي، من التسجيل وتأكيد البريد إلى الاشتراك والدفع، مع فحص واجهة البرمجة والتعريب والموبايل والأداء: 30 عيبًا. 21 نوفمبر 2026.', tools: 'Web · API · Performance', home: 1 },
  { id: 'futnext', track: 'qa', c: 'QA', tag: 'QA · UX', t: 'FUTNext: مراجعة الواجهة وتجربة الاستخدام', img: 'qa-futnext-1', sheets: s('qa-futnext-1', 'qa-futnext-2', 'qa-futnext-3'), d: 'مراجعة 18 صفحة على سطح المكتب والموبايل من حيث الشكل وسهولة الاستخدام: 15 عيبًا، لكل منها خطوات ونتيجة متوقعة ولقطة شاشة موضَّحة. 18 نوفمبر 2026.', tools: 'UI · UX · Mobile' },
  { id: 'taqdr1', track: 'qa', c: 'QA', tag: 'QA REPORT', t: 'تقدر: اختبار مساري الطالب والمعلم', img: 'qa-taqdr1-1', sheets: s('qa-taqdr1-1', 'qa-taqdr1-2', 'qa-taqdr1-3', 'qa-taqdr1-4'), d: 'سبع مشكلات في الدورين، لكل منها الوحدة والأولوية والنتيجة المتوقعة والفعلية ولقطة شاشة.', tools: 'Web · Education' },
  { id: 'taqdr2', track: 'qa', c: 'QA', tag: 'QA REPORT', t: 'تقدر: مراجعة الإصدار الجديد', img: 'qa-taqdr2-1', sheets: s('qa-taqdr2-1', 'qa-taqdr2-2', 'qa-taqdr2-3'), d: 'أربع مشكلات في تحديث جديد، مقتصرة على ما تغيّر في هذا الإصدار. 3 سبتمبر 2026.', tools: 'Regression' },
  { id: 'urc', track: 'qa', c: 'QA', tag: 'QA · MOBILE', t: 'تطبيق URCLINIC على Android وiOS', img: 'qa-urc-1', sheets: s('qa-urc-1', 'qa-urc-2'), d: 'ملاحظات شاشة بشاشة من اختبار التطبيق على النظامين، مع لقطات من الأجهزة.', tools: 'Android · iOS' },
  { id: 'findoweb', track: 'qa', c: 'QA', tag: 'QA · WEB', t: 'تقرير اختبار موقع Findo Group', img: 'qa-findoweb-1', sheets: s('qa-findoweb-1', 'qa-findoweb-2', 'qa-findoweb-3'), d: 'اختبار قسم العيوب وإعادة الاختبار في لوحة التحكم: الإضافة والمرفقات والإسناد والبحث والفلاتر والعربي والإنجليزي والوضع الداكن. 16 مشكلة، منها 2 حرجة. أكتوبر 2026.', tools: 'Web · AR / EN · Dark mode' },
  { id: 'findoai', track: 'qa', c: 'QA', tag: 'QA · AI', t: 'تقارير منصة Findo AI', img: 'qa-findoai-1', sheets: s('qa-findoai-1', 'qa-findoai-2', 'qa-findoai-dark-1', 'qa-findoai-dark-2', 'qa-findoai-dark-3'), d: 'تقريران: 17 بندًا في التوطين وتنسيق التاريخ والعملة وواجهات AI Actions وتكامل Facebook وInstagram، ومراجعة لتناسق الوضع الداكن رصدت 16 ملاحظة. يوليو 2026.', tools: 'Web · Localization · Dark mode', home: 1 },
  { id: 'ontime', track: 'qa', c: 'QA', tag: 'QA · MOBILE', t: 'تطبيق On Time لصالونات التجميل', img: 'qa-ontime-1', sheets: s('qa-ontime-1', 'qa-ontime-2', 'qa-ontime-3', 'qa-ontime-ar-1', 'qa-ontime-ar-2', 'qa-ontime-ar-3'), d: 'تقريران (عربي وإنجليزي) للتطبيق والموقع على Android وiOS: 10 مشكلات مؤكدة، منها مشكلة حرجة تُظهر أخطاء الخادم للمستخدم.', tools: 'Android · iOS · Localization' },
  { id: 'laundry', track: 'qa', c: 'QA', tag: 'QA · MOBILE', t: 'تطبيق خدمة الغسيل', img: 'qa-laundry-1', sheets: s('qa-laundry-1', 'qa-laundry-2', 'qa-laundry-3'), d: 'التحقق من مشكلات العميل ثم اختبار التطبيق: إسناد السائقين، والمحفظة والاشتراكات، وتحويل العملة، وبوابات الدفع.', tools: 'Mobile · Payments · Wallet' },
  { id: 'rntup', track: 'qa', c: 'QA', tag: 'QA · MOBILE', t: 'تطبيق RNTUP للإيجارات', img: 'qa-rntup-1', sheets: s('qa-rntup-1', 'qa-rntup-2', 'qa-rntup-3'), d: 'دورة اختبار وظيفي وواجهات: 7 مشكلات (2 حرجة) في تسجيل الدخول وخطط الاشتراك والدفع، والنتيجة: غير جاهز للإطلاق. يوليو 2026.', tools: 'Flutter · Android · Payments' },
  { id: 'b5', track: 'qa', c: 'QA', tag: 'QA · MOBILE', t: 'منصة B5 Hunt (Android)', img: 'qa-b5hunt-1', sheets: s('qa-b5hunt-1'), d: 'اختبار حساب الأعمال على Android: 7 مشكلات (3 حرجة)، منها تجاوز التحقق من رقم الهاتف والبريد، ومشكلة في العملة أثناء الدفع. أغسطس 2026.', tools: 'Android · Web · Elementor' },
  { id: 'magics', track: 'qa', c: 'QA', tag: 'QA · AI', t: 'تقرير Auto AI Magics الوظيفي', img: 'qa-magics-1', sheets: s('qa-magics-1', 'qa-magics-2', 'qa-magics-3'), d: '26 اختبارًا على Operations Hub وOmnichannel وHR: نجح 18 وفشل 4 وجزئي 2، والنتيجة: يحتاج إصلاحات قبل الإطلاق. يوليو 2026.', tools: 'Web · AI features · Workflows' },
  { id: 'urc-web', track: 'qa', c: 'QA', tag: 'QA · WEB', t: 'تقرير عيوب موقع URClinic', img: 'qa-urclinic-web-1', sheets: s('qa-urclinic-web-1', 'qa-urclinic-web-2', 'qa-urclinic-web-3'), d: 'تقرير عربي لموقع إدارة العيادات: ملخص بالعيوب ثم تفاصيل كل مشكلة بالخطوات والنتيجة المتوقعة والفعلية ولقطات الشاشة.', tools: 'Web · Dashboard · AR / EN' },
  { id: 'urc-app', track: 'qa', c: 'QA', tag: 'QA · MOBILE', t: 'تقرير اختبار تطبيق وموقع URClinic', img: 'qa-urclinic-app-3', sheets: s('qa-urclinic-app-3', 'qa-urclinic-app-1', 'qa-urclinic-app-2'), d: 'اختبار تطبيق المرضى والموقع: تسجيل الدخول والتحقق، وعرض الأطباء والعيادات، والتقييمات، وصفحات الحجز.', tools: 'Mobile · Web · Screenshots' },

  // ---------- WEB ----------
  { id: 'riza', track: 'web', c: 'Web', tag: 'WEB · STORE', t: 'متجر Riza Queen للأحذية', img: 'web-rizaqueen', sheets: s('web-rizaqueen'), d: 'متجر إلكتروني للأحذية النسائية بهوية بصرية مميزة، مدمج معه وكيل ذكاء اصطناعي يرد على العملاء ويُتم البيع آليًا على riza-store.com.', tools: 'WordPress · WooCommerce · Elementor', b: 'AI Agent', home: 1 },
  { id: 'ark', track: 'web', c: 'Web', tag: 'WEB · CORPORATE', t: 'ARK للأعمال والخدمات اللوجستية', img: 'web-ark', sheets: s('web-ark'), d: 'موقع شركة لوجستية عالمية يعرض حلول النقل والشحن متعدد الوسائط والتخليص الجمركي والتخزين والتوزيع.', tools: 'WordPress · Elementor', home: 1 },
  { id: 'urclinic', track: 'web', c: 'Web', tag: 'WEB · SYSTEM', t: 'نظام UrClinic لإدارة العيادات', img: 'web-urclinic', sheets: s('web-urclinic'), d: 'نظام متكامل لإدارة العيادات والمراكز الطبية عبر لوحة تحكم شاملة للمواعيد والأطباء والمرضى والخدمات.', tools: 'Web · Dashboard', home: 1 },
  { id: 'mazayada', track: 'web', c: 'Web', tag: 'WEB · PLATFORM', t: 'منصة مزايدة الوطنية', img: 'web-mazayada', sheets: s('web-mazayada'), d: 'المنصة الوطنية الرقمية للمزايدات العمومية، تتيح المشاركة في المزايدات الحية بشفافية كاملة وتتبّع فوري للأسعار.', tools: 'Web · Mobile app', home: 1 },
  { id: 'n8n', track: 'web', c: 'Web', tag: 'AUTOMATION · AI', t: 'n8n-job-hunter', img: 'gh-n8n-job-hunter', d: 'سير عمل n8n من 34 عقدة يجمع وظائف عن بُعد من ستة مصادر، ويقيّم كل وظيفة ويكتب خطاب تقديم بالذكاء الاصطناعي، ويحفظها في Google Sheets ويرسل ملخصًا يوميًا على Gmail.', tools: 'n8n · JavaScript · AI', link: 'https://github.com/zyadweb4/n8n-job-hunter', home: 1 },
];

const pick = (dir, name) => (HD.has(dir + '/' + name) ? 'assets/hd/' : 'assets/') + dir + '/' + name + '.webp';
export const sheetUrl = (p, name) => pick(p.sheetDir === 'img' ? 'img' : 'full', name);
export const thumbUrl = p => pick('img', p.img);

export const CERTS = [
  { img: 'cert-esri-sds-mooc', t: 'Spatial Data Science: The New Frontier in Analytics', s: 'Esri · MOOC · 6 أسابيع · نوفمبر 2026', n: 1 },
  { img: 'cert-esri-spatial-analysis', t: 'Getting Started with Spatial Analysis', s: 'Esri · دورة ويب · نوفمبر 2026' },
  { img: 'cert-esri-charts-reports', t: 'Working with Charts and Reports in ArcGIS Pro', s: 'Esri · ArcGIS Lab · فبراير 2025' },
  { img: 'cert-esri-arcgis-pro-basics', t: 'ArcGIS Pro Basics', s: 'Esri · دورة ويب · فبراير 2025' },
  { img: 'cert-iti-arcgis', t: 'مقدمة في ArcGIS ‏(60 ساعة)', s: 'معهد تكنولوجيا المعلومات ITI · 2026' },
  { img: 'cert-excellence', t: 'شهادة شكر وتقدير للتفوق في مشروع التخرج', s: 'قسم الجغرافيا، جامعة دمنهور · 2026' },
  { img: 'cert-skills', t: 'إفادة إجادة الأجهزة والبرامج المساحية', s: 'Level · Total Station · GPS · Echo Sounder' },
  { img: 'cert-mpl', t: 'برامج المساحة: Sokkia Link وSurfer وAutoCAD وCivil 3D', s: 'مكتبة مصر العامة، دمنهور · 2025' },
  { img: 'cert-skillshare-css', t: 'CSS: من الأساسيات إلى الاحتراف', s: 'Skillshare · أكتوبر 2026' },
  { img: null, t: 'Claude 101', s: 'Anthropic · يوليو 2026' },
];

export const SKILLS = ['ArcGIS Pro','ArcPy','QGIS','Python','ModelBuilder','Civil 3D','AutoCAD','InfraWorks','SketchUp','Surfer','Global Mapper','Spatial Analyst','Network Analyst','Arcade','ArcGIS Online','Sokkia Link','Remote Sensing','Playwright','Jira','TypeScript','Xcode','Android','Regression','Exploratory','RTL / i18n','Flutter','WordPress','WooCommerce','Elementor','HTML','CSS','SQL','Power BI','Excel','SEO','Claude Code','Claude','ChatGPT','Gemini','n8n','C# / .NET','GeoJSON'];

/* Each specialization has its own page and its own "pin" link (index.html?focus=…). */
export const TRACKS = {
  gis: {
    page: 'gis.html', short: 'GIS', label: 'GIS والمساحة', role: 'GIS Developer', loc: 'makadi', cv: CV.gis, cvLabel: 'سيرة GIS',
    period: '2023 – 2026',
    title: 'أعمال نظم المعلومات الجغرافية والمساحة',
    sub: 'تدريب ميداني 2023 إلى 2025، ومشروع التخرج، ومشروعات المكتب الفني',
    chips: ['جامعة دمنهور، شعبة المساحة وGIS', 'تدريب ومشروعات', 'الغردقة، البحر الأحمر'],
    stats: [['~4', 'سنوات مع AutoCAD وCivil 3D وGIS'], ['61K+', 'نقطة رفع مساحي'], ['11', 'مشروعًا'], ['3rd', 'على الكلية']],
    overview: 'لدي نحو أربع سنوات من العمل على AutoCAD وCivil 3D ونظم المعلومات الجغرافية. تدربت ميدانيًا بين 2023 و2025 على المحطة الشاملة وجهاز GPS والميزان وجهاز المسح البحري، ونفّذت مشروعات من الرفع المساحي حتى المخرجات النهائية، وأكبرها مشروع تخرجي: مدينة ذكية مدعومة بالذكاء الاصطناعي في الغردقة، ونال شهادة شكر وتقدير للتفوق.',
    doList: ['تحليل مكاني وهيدرولوجي وشبكي وتحليل شبكات المرافق.', 'الاستشعار عن بُعد: الغطاء النباتي والمائي وملاءمة الأراضي.', 'تصميم شبكات الصرف الصحي وتصريف مياه الأمطار على Civil 3D.', 'حصر الكميات وجداول BOQ، وحساب الحفر والردم.', 'أتمتة التحليل بلغة Python وArcPy وModelBuilder.', 'إخراج لوحات الخرائط والقطاعات الطولية والتقارير.'],
    wins: [['~4', 'سنوات من العمل على AutoCAD وCivil 3D ونظم المعلومات الجغرافية.'], ['61K+', 'نقطة رفع مساحي بُني عليها النموذج الرقمي المتكامل لمكادي.'], ['11', 'مشروعًا في التحليل المكاني والمكتب الفني والنمذجة ثلاثية الأبعاد.'], ['3rd', 'الثالث على كلية الآداب، مع شهادة تقدير للتفوق في مشروع التخرج.']],
    toolGroups: [['أجهزة الرفع الميداني', ['المحطة الشاملة', 'جهاز GPS', 'الميزان', 'جهاز المسح البحري']], ['البرامج', ['ArcGIS Pro', 'ArcGIS Online', 'QGIS', 'Global Mapper', 'Python / ArcPy', 'ModelBuilder', 'AutoCAD', 'Civil 3D', 'InfraWorks', 'SketchUp', 'Surfer', 'Sokkia Link']]],
    workflowTitle: 'من الموقع إلى اللوحة النهائية',
    workflow: [['الرفع المساحي', 'المحطة الشاملة وGPS والميزان وجهاز المسح البحري'], ['المعالجة', 'Sokkia Link وأنظمة الإحداثيات ونماذج الارتفاع الرقمية وخطوط الكنتور'], ['التحليل', 'ArcGIS Pro وQGIS وPython/ArcPy وModelBuilder'], ['التصميم', 'Civil 3D وAutoCAD وInfraWorks وSketchUp'], ['التسليم', 'لوحات الخرائط والقطاعات الطولية وحصر الكميات والتقارير']],
    projectsTitle: 'لوحات المشروعات',
  },
  qa: {
    page: 'qa.html', short: 'QA', label: 'اختبار الجودة', role: 'QA Engineer', loc: 'kafr', cv: CV.qa, cvLabel: 'سيرة QA',
    period: 'Jun 2025 – Present',
    title: 'مختبر جودة برمجيات (ويب وموبايل)',
    sub: 'Findo Group، يونيو 2025 حتى الآن',
    chips: ['عن بُعد', 'دوام كامل', 'iOS · Android · Web'],
    stats: [['174', 'عيبًا موثّقًا (69 + 105)'], ['13', 'تقرير جودة'], ['105', 'عيبًا في نوفمبر وديسمبر 2026'], ['20', 'مجموعة اختبار في QA Pro']],
    overview: 'أعمل عن بُعد مع فريق Findo Group منذ منتصف 2025 على اختبار تطبيقات Flutter على iOS وAndroid ومنصات الويب قبل كل إصدار. أكتب تقارير أخطاء يستطيع المطوّر تكرارها، وأتابع كل مشكلة على Jira حتى إغلاقها، وأشارك أيضًا في تطوير Flutter مع الفريق نفسه.',
    doList: ['اختبار كل إصدار على Xcode Simulator ومحاكي Android والأجهزة الفعلية: وظيفي وانحدار وSmoke واستكشافي وواجهات.', 'تقارير جودة منظمة: خطوات التكرار والنتيجة المتوقعة والفعلية ودرجة الخطورة ولقطات الشاشة.', 'تسجيل المشكلات وترتيب أولوياتها ومتابعتها على Jira، وإعادة اختبار الإصلاحات.', 'اختبار ميزات الذكاء الاصطناعي داخل التطبيقات، والتعريب، واتجاه RTL.', 'مراجعة الإصدارات وفق إرشادات App Store وGoogle Play قبل الرفع.', 'استخدام أدوات الذكاء الاصطناعي لصياغة حالات الاختبار وتسريع كتابة التقارير.'],
    wins: [['105', 'عيوب في 6 تقارير جديدة بين نوفمبر وديسمبر 2026 (مزايدة، FindoGroup ERP، AMAS Tours، B5 Hunt، FUTNext).'], ['69', 'مشكلة موثّقة في 7 تقارير و5 منتجات بين يوليو وسبتمبر 2026.'], ['AI', 'اكتشاف مساعد ذكاء اصطناعي يجيب بالإنجليزية رغم اختيار اللغة العربية.'], ['20', 'مجموعة اختبار آلية في QA Pro، الأداة التي بنيتها بـ Electron وPlaywright.']],
    toolGroups: [['الأدوات', ['Jira', 'Xcode Simulator', 'Android Emulator', 'Real devices', 'Playwright', 'Flutter', 'Excel', 'Claude Code', 'ChatGPT', 'Gemini']], ['أنواع الاختبار', ['وظيفي', 'انحدار', 'Smoke', 'استكشافي', 'واجهة المستخدم', 'التعريب وRTL', 'ميزات الذكاء الاصطناعي', 'إرشادات المتاجر']]],
    severity: [['حرجة', 25], ['عالية', 8], ['متوسطة', 22], ['منخفضة', 3], ['بدون تصنيف', 11]],
    bugs: [
      ['Findo AI', 'التعريب', 'حرجة', 'إجابات الذكاء الاصطناعي لا تلتزم باللغة المختارة', 'عند ضبط التطبيق على العربية وطرح سؤال بالعربية، يجيب الذكاء الاصطناعي بالإنجليزية.', 'تطابق إجابات الذكاء الاصطناعي، ومنها رسائل الخطأ، لغة التطبيق المختارة دائمًا.'],
      ['Taqdr', 'دور المعلم، نوع الدرس', 'عالية', 'الضغط على نص الخيار يحدد الخيار الذي قبله', 'في شاشة نوع الدرس، الضغط على نص خيار مثل «رابط ملف مباشر» يحدد الخيار السابق له.', 'الضغط على نص الخيار أو دائرة الاختيار يحدد الخيار نفسه.'],
      ['B5 Hunt', 'الصفحات العربية، RTL', 'متوسطة', 'أزرار التنقل بين الصفحات معكوسة في الصفحات العربية', 'أزرار التنقل تحتفظ بترتيب اليسار إلى اليمين، فلا يتبع التنقل اتجاه القراءة العربي.', 'تلتزم أزرار التنقل باتجاه اليمين إلى اليسار في كل الصفحات العربية.'],
    ],
    projectsTitle: 'صفحات من التقارير',
  },
  web: {
    page: 'web.html', short: 'WEB', label: 'تطوير الويب', role: 'Web Developer', loc: 'oct6', cv: CV.qa, cvLabel: 'السيرة الذاتية',
    period: 'WordPress · WooCommerce · Flutter',
    title: 'مطوّر ويب: WordPress وFlutter',
    sub: 'مواقع شركات ومتاجر WooCommerce كاملة، وتطوير Flutter مع فريق Findo Group',
    chips: ['عن بُعد', 'WooCommerce', 'Flutter'],
    stats: [['~1', 'عام مع WordPress'], ['~1', 'عام مع متجر Riza Queen'], ['4', 'مواقع عملاء'], ['3', 'مستودعات عامة']],
    overview: 'أبني مواقع شركات على WordPress وElementor، ومتاجر WooCommerce إلكترونية كاملة، من إعداد الدومين والاستضافة حتى الإطلاق. أدرت متجر Riza Queen للأحذية النسائية (riza-store.com) لأحد العملاء لنحو عام، وأنا أيضًا ضمن فريق Flutter في Findo Group إلى جانب عملي في اختبار الجودة.',
    doList: ['مواقع شركات بـ Elementor ومتاجر WooCommerce كاملة، من الدومين حتى الإطلاق.', 'المنتجات والتصنيفات والمتغيرات، والسلة وإتمام الطلب، والدفع والشحن، والكوبونات.', 'ربط الدومينات، ورفع المواقع ونقلها، وتفعيل شهادات SSL.', 'SEO داخل الصفحات، والعناوين والوصف، وبنية الموقع، والمقالات.', 'إضافات الحماية، والنسخ الاحتياطي، والتحديثات، وتحسين السرعة.', 'المشاركة في تطوير تطبيقات Flutter مع فريق Findo Group.'],
    wins: [['~1', 'عام من بناء مواقع WordPress ومتاجر WooCommerce.'], ['~1', 'عام في إدارة متجر Riza Queen: المنتجات والبيانات ومقالات SEO.'], ['3', 'مستودعات عامة: gis-survey-toolkit وqa-automation-playwright وn8n-job-hunter.']],
    toolGroups: [['الأدوات', ['WordPress', 'Elementor', 'WooCommerce', 'SEO plugins', 'Security plugins', 'HTML', 'CSS', 'Flutter', 'GitHub']]],
    capabilities: [['متاجر WooCommerce', 'المنتجات والتصنيفات والمتغيرات، والسلة وإتمام الطلب، والدفع والشحن.'], ['الدومين والاستضافة', 'ربط الدومينات، ورفع المواقع ونقلها، وشهادات SSL.'], ['SEO والمحتوى', 'العناوين والوصف، وبنية الموقع، والمقالات.'], ['الحماية والصيانة', 'إضافات الحماية، والنسخ الاحتياطي، والتحديثات، والسرعة.'], ['الواجهة والاختبار', 'HTML وCSS، والاختبار على المتصفحات والأجهزة قبل الإطلاق.'], ['تطوير Flutter', 'المشاركة في تطوير تطبيقات Flutter مع فريق Findo Group.']],
    projectsTitle: 'مواقع ومشاريع اشتغلت عليها',
  },
  data: {
    page: 'data.html', short: 'DATA', label: 'إدخال البيانات وSEO', role: 'Data Entry · SEO', loc: 'kafr', cv: CV.data, cvLabel: 'سيرة إدخال البيانات',
    period: '2023 – Present',
    title: 'أخصائي إدخال بيانات وSEO',
    sub: 'Findo Group، منذ 2023 حتى الآن',
    chips: ['العربية والإنجليزية', 'إدخال بيانات', 'SEO'],
    stats: [['3', 'سنوات في الوظيفة'], ['~1', 'عام مع متجر Riza Queen'], ['2', 'لغتان للبيانات'], ['2025', 'الانضمام لفريق الجودة']],
    overview: 'أعمل منذ 2023 في Findo Group على إدخال سجلات الشركة ومراجعتها بالعربية والإنجليزية، وإعداد التقارير، وكتابة محتوى متوافق مع محركات البحث. وخلال نحو عام أدرت أيضًا محتوى متجر Riza Queen الإلكتروني، ومنذ منتصف 2025 أعمل كذلك في فريق اختبار الجودة.',
    doList: ['إدخال سجلات الشركة وتحديثها بالعربية والإنجليزية بدقة عالية.', 'مطابقة البيانات مع مصادرها، ومعالجة التكرار وعدم الاتساق.', 'إعداد التقارير والملخصات على Excel وWord وPowerPoint.', 'استخدام SQL للبحث عن السجلات وتحديثها.', 'إدارة متجر Riza Queen لنحو عام: المنتجات والبيانات ومقالات SEO.', 'كتابة مقالات متوافقة مع SEO ونشرها على WordPress.'],
    wins: [['3', 'سنوات من إدخال البيانات وSEO في Findo Group.'], ['~1', 'عام في إدارة متجر Riza Queen.'], ['AR/EN', 'سجلات بلغتين، مع مراجعة كل إدخال مقابل مصدره.'], ['QA', 'الانتقال إلى فريق اختبار الجودة في 2025.']],
    toolGroups: [['الأدوات', ['Excel', 'Word', 'PowerPoint', 'SQL', 'WordPress', 'Elementor', 'WooCommerce', 'SEO']], ['لغات البيانات', ['العربية', 'الإنجليزية']]],
    workflowTitle: 'كيف كان يسير العمل',
    workflow: [['المصدر', 'مستندات وسجلات الشركة التي تصل للإدخال.'], ['الإدخال', 'إدخال السجلات وتحديثها بالعربية والإنجليزية.'], ['المراجعة', 'مطابقة كل إدخال مع مصدره ومعالجة التكرار.'], ['الاستعلام', 'البحث عن السجلات وتحديثها باستعلامات SQL.'], ['التقرير', 'تقارير وملخصات على Excel وWord وPowerPoint.']],
    projectsTitle: null,
  },
};
export const TRACK_ORDER = ['gis', 'qa', 'web', 'data'];

// English mode: swap every Arabic string in the data for its English version (i18n.js)
if (window.LANG === 'en' && window.T_DEEP) [LOCS, PROJECTS, CERTS, TRACKS].forEach(window.T_DEEP);
