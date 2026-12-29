export type HallId = 'lobby' | 'ancient' | 'science' | 'literature';
export type Language = 'ar' | 'en';

export interface BilingualText {
  ar: string;
  en: string;
}

export interface HallDefinition {
  id: HallId;
  order: number;
  name: BilingualText;
  shortName: BilingualText;
  subtitle: BilingualText;
  accentHex: string;
  accentSoft: string;
  spawnPos: [number, number, number];
  spawnLookAt: [number, number, number];
  wingDirection: [number, number]; // [x, z] normalized direction hint
}

export type SculptureStyle =
  | 'obelisk-bust'
  | 'royal-crown'
  | 'step-pyramid'
  | 'solar-disc'
  | 'femto-ring'
  | 'atomic-orbit'
  | 'cardiac-helix'
  | 'wave-cone'
  | 'literary-quill'
  | 'acoustic-arch'
  | 'sculpted-monolith'
  | 'beacon-book';

export interface HistoricalFigure {
  id: string;
  hallId: Exclude<HallId, 'lobby'>;
  name: BilingualText;
  title: BilingualText;
  era: BilingualText;
  years: string;
  accessionNo: string;
  biography: BilingualText;
  achievements: { ar: string[]; en: string[] };
  quote: BilingualText;
  portraitUrl?: string; // Generated oil painting portrait URL when available
  emblemGlyph: string; // Architectural typographic monogram / symbol for bespoke SVG plates
  palette: {
    primary: string;
    secondary: string;
    glow: string;
  };
  sculptureStyle: SculptureStyle;
  position: [number, number, number]; // World pedestal center on floor (y=0)
  rotationY: number; // Direction the front of the exhibit faces
  focusDistance: number; // Ideal camera viewing distance in front of the exhibit
}

export const HALLS: Record<HallId, HallDefinition> = {
  lobby: {
    id: 'lobby',
    order: 0,
    name: {
      ar: 'بهو الاستقبال الرئيسي',
      en: 'Grand Central Atrium',
    },
    shortName: {
      ar: 'البهو',
      en: 'Atrium',
    },
    subtitle: {
      ar: 'مسلة الجرانيت الأسود وتفرع الأجنحة الثلاثة',
      en: 'Black granite obelisk radiating to three monumental wings',
    },
    accentHex: '#d4af5f',
    accentSoft: 'rgba(212, 175, 95, 0.2)',
    spawnPos: [0, 1.72, 10.2],
    spawnLookAt: [0, 2.35, -4],
    wingDirection: [0, 0],
  },
  ancient: {
    id: 'ancient',
    order: 1,
    name: {
      ar: 'قاعة بناة الحضارة',
      en: 'Hall of Ancient Civilization',
    },
    shortName: {
      ar: 'بناة الحضارة',
      en: 'Ancient',
    },
    subtitle: {
      ar: 'روائع المعمار والملكوت على ضفاف النيل الخالد',
      en: 'Monuments of architecture and kingship along the eternal Nile',
    },
    accentHex: '#e0a952',
    accentSoft: 'rgba(224, 169, 82, 0.22)',
    spawnPos: [0, 1.72, -16.2],
    spawnLookAt: [0, 2.1, -30],
    wingDirection: [0, -1],
  },
  science: {
    id: 'science',
    order: 2,
    name: {
      ar: 'قاعة رواد العلم والفكر',
      en: 'Hall of Pioneers of Science',
    },
    shortName: {
      ar: 'رواد العلم',
      en: 'Science',
    },
    subtitle: {
      ar: 'إسهامات مصرية غيّرت الفيزياء والكيمياء وجراحة القلب',
      en: 'Egyptian breakthroughs shaping chemistry, physics, and medicine',
    },
    accentHex: '#38bdf8',
    accentSoft: 'rgba(56, 189, 248, 0.22)',
    spawnPos: [-16.2, 1.72, 0],
    spawnLookAt: [-30, 2.0, 0],
    wingDirection: [-1, 0],
  },
  literature: {
    id: 'literature',
    order: 3,
    name: {
      ar: 'قاعة رموز الأدب والفن',
      en: 'Hall of Literature & Art',
    },
    shortName: {
      ar: 'الأدب والفن',
      en: 'Arts',
    },
    subtitle: {
      ar: 'ذاكرة القاهرة الخديوية بين الكلمة والنغم والنحت',
      en: 'Khedivial Cairo legacy in prose, song, and sculpture',
    },
    accentHex: '#f59e0b',
    accentSoft: 'rgba(245, 158, 11, 0.22)',
    spawnPos: [16.2, 1.72, 0],
    spawnLookAt: [30, 2.0, 0],
    wingDirection: [1, 0],
  },
};

export const HALL_ORDER: HallId[] = ['lobby', 'ancient', 'science', 'literature'];

export const FIGURES: HistoricalFigure[] = [
  // ===================== HALL 1: ANCIENT CIVILIZATION =====================
  {
    id: 'ramesses-ii',
    hallId: 'ancient',
    name: {
      ar: 'رمسيس الثاني',
      en: 'Ramesses II',
    },
    title: {
      ar: 'أعظم بنائي الدولة الحديثة',
      en: 'Great Builder of the New Kingdom',
    },
    era: {
      ar: 'الأسرة التاسعة عشرة · الدولة الحديثة',
      en: '19th Dynasty · New Kingdom',
    },
    years: '1303 – 1213 BCE',
    accessionNo: 'EG-ANC-01',
    biography: {
      ar: 'حكم مصر ستة وستين عاماً شهدت فيها الإمبراطورية ذروة ازدهارها المعماري والدبلوماسي. شيّد معبدَي أبو سمبل المنحوتَين في قلب الجبل، وأكمل بهو الأعمدة العظيم في الكرنك، وأبرم أول معاهدة سلام مكتوبة وموثقة في تاريخ البشرية بعد معركة قادش.',
      en: 'Reigning for sixty-six years, Ramesses II led Egypt to the pinnacle of architectural ambition and diplomacy. He carved the twin rock temples of Abu Simbel, completed the Great Hypostyle Hall at Karnak, and ratified humanity’s earliest recorded peace treaty.',
    },
    achievements: {
      ar: [
        'تشييد معبدَي أبو سمبل بمعجزة تعامد الشمس مرتين كل عام',
        'إتمام بهو الأعمدة العظيم في معبد الكرنك ومعبد الرامسيوم',
        'توقيع أول معاهدة سلام دولية موثقة مع الحيثيين (معاهدة قادش)',
        'تأسيس العاصمة الملكية بي رعمسيس في شرق الدلتا',
      ],
      en: [
        'Built the rock temples of Abu Simbel with biannual solar alignment',
        'Completed the Great Hypostyle Hall at Karnak and the Ramesseum',
        'Ratified the world’s earliest known international peace treaty',
        'Founded the monumental capital Pi-Ramesses in the eastern Delta',
      ],
    },
    quote: {
      ar: '«الخلود يُصنع بالحجر المخلص، وبالعدل الذي يحفظ هيبة النيل للأجيال القادمة.»',
      en: '“Eternity is carved in faithful stone, and in the justice that preserves the Nile for ages to come.”',
    },
    portraitUrl: '/src/assets/images/portrait_ramesses_ii_1798564660868.jpg',
    emblemGlyph: 'ر',
    palette: {
      primary: '#c89f54',
      secondary: '#1e3a5f',
      glow: '#f3cf7a',
    },
    sculptureStyle: 'obelisk-bust',
    position: [-5.6, 0, -24.5],
    rotationY: Math.PI / 2,
    focusDistance: 3.9,
  },
  {
    id: 'hatshepsut',
    hallId: 'ancient',
    name: {
      ar: 'حتشبسوت',
      en: 'Hatshepsut',
    },
    title: {
      ar: 'سيدة العرش وبانية الدير البحري',
      en: 'Female Pharaoh & Builder of Deir el-Bahari',
    },
    era: {
      ar: 'الأسرة الثامنة عشرة · الدولة الحديثة',
      en: '18th Dynasty · New Kingdom',
    },
    years: '1507 – 1458 BCE',
    accessionNo: 'EG-ANC-02',
    biography: {
      ar: 'واحدة من أنجح من اعتلَوا عرش مصر على الإطلاق. اتسم عهدها بالاستقرار والازدهار الاقتصادي بدلاً من الحروب، فنظّمت البعثة التجارية الأسطورية إلى بلاد بونت، وخلّد مهندسها سننموت اسمها في معبد الدير البحري المتدرج بين صخور طيبة.',
      en: 'Among the most accomplished sovereigns of ancient Egypt, Hatshepsut championed prosperity and trade over conquest. She dispatched the famed maritime expedition to Punt and commissioned the terraced mortuary sanctuary of Deir el-Bahari beneath the cliffs of Thebes.',
    },
    achievements: {
      ar: [
        'تشييد معبد الدير البحري الفريد بمدرجاته الحجرية المنسجمة مع الجبل',
        'قيادة بعثة بلاد بونت لجلب البخور والمر والأشجار النادرة والأحجار الكريمة',
        'إقامة مسلتين عظيمتين من الجرانيت الوردي في معبد الكرنك',
        'ترسيخ عقدين من السلام والتبادل التجاري المزدهر مع جيران مصر',
      ],
      en: [
        'Commissioned the terraced Temple of Deir el-Bahari at Thebes',
        'Directed the celebrated trade expedition to the Land of Punt',
        'Erected towering pink-granite obelisks within Karnak Temple',
        'Secured two decades of peaceful expansion and cultural revival',
      ],
    },
    quote: {
      ar: '«قد شُيّدت هذه الآثار لا للفخر العابر، بل ليبقى اسم مصر شامخاً ما أشرقت الشمس.»',
      en: '“These monuments stand not for passing pride, but so Egypt endures as long as the sun rises.”',
    },
    portraitUrl: '/src/assets/images/portrait_hatshepsut_1798564662521.jpg',
    emblemGlyph: 'ح',
    palette: {
      primary: '#d4a359',
      secondary: '#264653',
      glow: '#ffd68a',
    },
    sculptureStyle: 'royal-crown',
    position: [5.6, 0, -24.5],
    rotationY: -Math.PI / 2,
    focusDistance: 3.9,
  },
  {
    id: 'imhotep',
    hallId: 'ancient',
    name: {
      ar: 'إمحوتب',
      en: 'Imhotep',
    },
    title: {
      ar: 'أبو العمارة الحجرية والطب المصري',
      en: 'Father of Stone Architecture & Medicine',
    },
    era: {
      ar: 'الأسرة الثالثة · الدولة القديمة',
      en: '3rd Dynasty · Old Kingdom',
    },
    years: 'c. 2650 – 2600 BCE',
    accessionNo: 'EG-ANC-03',
    biography: {
      ar: 'العبقري الأول في التاريخ المعماري والطبي؛ وزير الملك زوسر ومصمّم هرم سقارة المدرّج، أول بناء حجري ضخم عرفته البشرية. جمع بين الهندسة والفلك والكتابة والطب، حتى قدّسته الأجيال اللاحقة بوصفه رمز الحكمة والشفاء.',
      en: 'History’s first recorded polymath and architect, Imhotep served Pharaoh Djoser and designed the Step Pyramid of Saqqara—the earliest monumental stone edifice on Earth. His mastery spanned engineering, astronomy, and medicine, earning centuries of reverence as a sage of healing.',
    },
    achievements: {
      ar: [
        'تصميم وبناء هرم زوسر المدرّج بسقارة من الحجر الجيري المنحوت',
        'ابتكار الأعمدة الحجرية المضلّعة والمجمّع الجنائزي المحاط بالأسوار',
        'إرساء أسس الطب التجريبي المبكر وتشخيص الأمراض والإصابات',
        'نقل البشرية من عصر البناء بالطوب اللبن إلى عصر الصروح الحجرية الخالدة',
      ],
      en: [
        'Designed the Step Pyramid of Djoser at Saqqara in dressed limestone',
        'Pioneered fluted stone columns and monumental enclosure complexes',
        'Laid foundational observations in early diagnostic medicine',
        'Transitioned architecture from mudbrick into enduring monumental stone',
      ],
    },
    quote: {
      ar: '«تستيقظ الحكمة حين يجمع العقل بين دقة الميزان ورحمة المداوي.»',
      en: '“Wisdom awakens where the precision of the plumb line meets the mercy of the healer.”',
    },
    emblemGlyph: 'إ',
    palette: {
      primary: '#cfa463',
      secondary: '#4b3b2a',
      glow: '#f6d28a',
    },
    sculptureStyle: 'step-pyramid',
    position: [-5.6, 0, -33.5],
    rotationY: Math.PI / 2,
    focusDistance: 3.9,
  },
  {
    id: 'akhenaten',
    hallId: 'ancient',
    name: {
      ar: 'أخناتون',
      en: 'Akhenaten',
    },
    title: {
      ar: 'صاحب ثورة الفكر والفن في العمارنة',
      en: 'Visionary of Amarna Thought & Art',
    },
    era: {
      ar: 'الأسرة الثامنة عشرة · عصر العمارنة',
      en: '18th Dynasty · Amarna Period',
    },
    years: 'c. 1380 – 1336 BCE',
    accessionNo: 'EG-ANC-04',
    biography: {
      ar: 'أحدث أمنحتب الرابع — الذي سمّى نفسه أخناتون — أحد أعمق التحولات الفكرية والفنية في العالم القديم. أسّس مدينة أخيتاتون (تل العمارنة)، ودعا إلى أناشيد نور الشمس الواحد، فأطلق مدرسة فنية واقعية غير مسبوقة احتفت بالحياة والأسرة والطبيعة.',
      en: 'Born Amenhotep IV, Akhenaten sparked one of antiquity’s boldest cultural and artistic revolutions. Founding the sunlit capital of Akhetaten (Amarna), he inspired luminous hymns and an expressive naturalistic art movement celebrating life, family, and nature.',
    },
    achievements: {
      ar: [
        'تأسيس مدينة أخيتاتون (تل العمارنة) بتخطيط حضري مفتوح للنور',
        'إطلاق مدرسة فن العمارنة التي قدّمت الواقعية والإنسانية بديلاً للجمود',
        'صياغة «النشيد العظيم لآتون» أحد أرقى نصوص الشعر الكوني القديم',
        'إعادة تعريف العلاقة بين الفن والطبيعة والتعبير الوجداني الصادق',
      ],
      en: [
        'Founded the open sunlit capital city of Akhetaten at Amarna',
        'Launched the expressive, naturalistic Amarna artistic revolution',
        'Composed the Great Hymn to the Aten, a landmark of ancient poetry',
        'Redefined visual art around human tenderness and observation of nature',
      ],
    },
    quote: {
      ar: '«ما أبهى شروقك في أفق السماء، أيها النور الحيّ الذي يمنح الأرض دفئها.»',
      en: '“How radiant is your rising in the horizon of heaven, living light that warms the earth.”',
    },
    emblemGlyph: 'أ',
    palette: {
      primary: '#e29e3b',
      secondary: '#59341d',
      glow: '#ffce6e',
    },
    sculptureStyle: 'solar-disc',
    position: [5.6, 0, -33.5],
    rotationY: -Math.PI / 2,
    focusDistance: 3.9,
  },

  // ===================== HALL 2: PIONEERS OF SCIENCE =====================
  {
    id: 'ahmed-zewail',
    hallId: 'science',
    name: {
      ar: 'د. أحمد زويل',
      en: 'Dr. Ahmed Zewail',
    },
    title: {
      ar: 'رائد كيمياء الفيمتو وحائز نوبل',
      en: 'Pioneer of Femtochemistry & Nobel Laureate',
    },
    era: {
      ar: 'العلم الحديث · القرن العشرين والحادي والعشرون',
      en: 'Modern Science · 20th–21st Century',
    },
    years: '1946 – 2016',
    accessionNo: 'EG-SCI-01',
    biography: {
      ar: 'وُلد في دمنهور وتدرّج من جامعة الإسكندرية إلى صدارة الفيزياء الكيميائية العالمية. ابتكر تقنية الليزر فائق القِصر لمشاهدة حركة الذرات أثناء التفاعل الكيميائي في زمن الفيمتو ثانية (جزء من مليون مليار جزء من الثانية)، فنال جائزة نوبل في الكيمياء عام ١٩٩٩.',
      en: 'Born in Damanhour and educated at Alexandria University, Ahmed Zewail revolutionized chemical science by inventing ultrafast laser spectroscopy. By capturing atomic motion during chemical reactions at the femtosecond scale, he earned the 1999 Nobel Prize in Chemistry.',
    },
    achievements: {
      ar: [
        'جائزة نوبل في الكيمياء عام ١٩٩٩ لابتكاره كيمياء الفيمتو ثانية',
        'تطوير التصوير الميكروسكوبي الإلكتروني الرباعي الأبعاد (4D EM)',
        'نشر أكثر من ٦٠٠ بحث علمي وكتاب «عصر العلم» الملهم للأجيال',
        'تأسيس مدينة زويل للعلوم والتكنولوجيا لخدمة البحث العلمي في مصر',
      ],
      en: [
        '1999 Nobel Prize in Chemistry for pioneering femtochemistry',
        'Developed 4D ultrafast electron microscopy',
        'Published over 600 groundbreaking scientific papers',
        'Founded Zewail City of Science and Technology in Egypt',
      ],
    },
    quote: {
      ar: '«إن الإنجازات العلمية الكبرى لا تولد من الموارد وحدها، بل من الشغف بالمعرفة والإصرار.»',
      en: '“Great scientific breakthroughs are born not of resources alone, but of curiosity and perseverance.”',
    },
    portraitUrl: '/src/assets/images/portrait_ahmed_zewail_1798564661919.jpg',
    emblemGlyph: 'ز',
    palette: {
      primary: '#38bdf8',
      secondary: '#0f2744',
      glow: '#7dd3fc',
    },
    sculptureStyle: 'femto-ring',
    position: [-24.5, 0, -5.6],
    rotationY: 0,
    focusDistance: 3.9,
  },
  {
    id: 'sameera-moussa',
    hallId: 'science',
    name: {
      ar: 'د. سميرة موسى',
      en: 'Dr. Sameera Moussa',
    },
    title: {
      ar: 'أول عالمة ذرة مصرية ورائدة الاستخدام السلمي',
      en: 'First Egyptian Nuclear Physicist',
    },
    era: {
      ar: 'العلم الحديث · منتصف القرن العشرين',
      en: 'Modern Science · Mid-20th Century',
    },
    years: '1917 – 1952',
    accessionNo: 'EG-SCI-02',
    biography: {
      ar: 'أول معيدة بكلية العلوم في جامعة القاهرة وأول مصرية تنال الدكتوراه في الإشعاع الذري. كرّست أبحاثها لحلم إنساني نبيل: تسخير الطاقة النووية لعلاج السرطان بتكلفة ميسّرة للجميع، فنظّمت مؤتمر «الذرة من أجل السلام» وتركت بصمة خالدة في تاريخ العلم العربي.',
      en: 'The first female lecturer at Cairo University’s Faculty of Science and Egypt’s first nuclear radiation PhD, Sameera Moussa dedicated her brilliance to a humanitarian vision: affordable nuclear medicine for cancer treatment. She organized the Atoms for Peace conference in Cairo.',
    },
    achievements: {
      ar: [
        'التوصل إلى معادلة رياضية لتفتيت ذرات المعادن الرخيصة لخفض تكلفة العلاج الإشعاعي',
        'تنظيم مؤتمر «الذرة من أجل السلام» بمشاركة نخبة علماء العالم في القاهرة',
        'تأسيس هيئة الطاقة الذرية المصرية مع كوكبة من رواد الفيزياء',
        'إلهام أجيال من النساء العربيات لاقتحام ميادين الفيزياء النووية والبحث العلمي',
      ],
      en: [
        'Formulated methods to reduce the cost of medical isotope production',
        'Organized the international Atoms for Peace conference in Cairo',
        'Contributed to founding Egypt’s Atomic Energy Commission',
        'Inspired generations of women across the region to pursue physics',
      ],
    },
    quote: {
      ar: '«أمنيتي أن يكون علاج السرطان بالذرة في متناول كل مريض، كالأسبرين في سهولته.»',
      en: '“I wish for nuclear cancer treatment to be as accessible to every patient as aspirin.”',
    },
    emblemGlyph: 'س',
    palette: {
      primary: '#22d3ee',
      secondary: '#102a43',
      glow: '#a5f3fc',
    },
    sculptureStyle: 'atomic-orbit',
    position: [-24.5, 0, 5.6],
    rotationY: Math.PI,
    focusDistance: 3.9,
  },
  {
    id: 'magdi-yacoub',
    hallId: 'science',
    name: {
      ar: 'د. مجدي يعقوب',
      en: 'Sir Magdi Yacoub',
    },
    title: {
      ar: 'أمير القلوب وجراح زراعة القلب العالمي',
      en: 'Pioneer of Cardiac Surgery & Humanitarian',
    },
    era: {
      ar: 'الطب الحديث · القرن العشرون والحادي والعشرون',
      en: 'Modern Medicine · 20th–21st Century',
    },
    years: '1935 – Present',
    accessionNo: 'EG-SCI-03',
    biography: {
      ar: 'علامة فارقة في تاريخ جراحة القلب وزراعة الأعضاء على مستوى العالم. أجرى آلاف عمليات زرع القلب والرئة بدقة متناهية، وتوّج مسيرته العلمية والإنسانية بتأسيس مركز أسوان للقلب ومؤسسة مجدي يعقوب لتقديم أرقى رعاية طبية مجانية للأطفال والكبار.',
      en: 'A towering figure in cardiothoracic surgery, Sir Magdi Yacoub performed more heart and lung transplants than almost any surgeon in history. He crowned his scientific legacy by founding the Aswan Heart Centre, delivering world-class cardiac care free of charge.',
    },
    achievements: {
      ar: [
        'إجراء أكثر من ٢٠ ألف عملية قلب مفتوح وزراعة قلب ورئة ناجحة عالمياً',
        'تطوير تقنية عملية «روس» لإصلاح صمامات القلب المعقدة للأطفال',
        'تأسيس مركز أسوان للقلب كمنارة بحثية وإنسانية لعلاج المرضى مجاناً',
        'تكريمه بقلادة النيل العظمى ولقب فارس من المملكة المتحدة تقديراً لعطائه',
      ],
      en: [
        'Performed over 20,000 open-heart and transplant procedures worldwide',
        'Advanced the Ross procedure and complex congenital valve repairs',
        'Founded the Aswan Heart Centre for free specialist care and research',
        'Awarded the Order of the Nile and British Knighthood for service',
      ],
    },
    quote: {
      ar: '«العمل بصمت وإتقان من أجل قلب طفل ينبض بالأمل هو أعظم وسام يمكن للإنسان أن يحمله.»',
      en: '“Working quietly with excellence so a child’s heart beats with hope is life’s highest honor.”',
    },
    portraitUrl: '/src/assets/images/portrait_magdi_yacoub_1798564661900.jpg',
    emblemGlyph: 'م',
    palette: {
      primary: '#60a5fa',
      secondary: '#0f1f38',
      glow: '#bfdbfe',
    },
    sculptureStyle: 'cardiac-helix',
    position: [-33.5, 0, -5.6],
    rotationY: 0,
    focusDistance: 3.9,
  },
  {
    id: 'ali-mosharafa',
    hallId: 'science',
    name: {
      ar: 'د. علي مصطفى مشرفة',
      en: 'Dr. Ali Moustafa Mosharafa',
    },
    title: {
      ar: 'عميد الفيزياء النظرية وأينشتاين العرب',
      en: 'Dean of Theoretical Physics',
    },
    era: {
      ar: 'العلم الحديث · النصف الأول من القرن العشرين',
      en: 'Modern Science · Early 20th Century',
    },
    years: '1898 – 1950',
    accessionNo: 'EG-SCI-04',
    biography: {
      ar: 'أول مصري ينال درجة دكتوراه العلوم (D.Sc.) من جامعة لندن، وأول عميد مصري لكلية العلوم بجامعة القاهرة. قدّم أبحاثاً متقدمة في ميكانيكا الكم والنظرية النسبية وربط الإشعاع بالمادة، وحرص على تبسيط العلوم للجمهور في كتب خالدة بلغة عربية رفيعة.',
      en: 'The first Egyptian to earn a Doctor of Science degree from the University of London and the first Egyptian dean of Cairo University’s Faculty of Science. His pioneering papers bridged quantum mechanics, relativity, and radiation while making modern physics accessible in Arabic.',
    },
    achievements: {
      ar: [
        'نشر ٢٥ بحثاً رائداً في النسبية ونظرية الكم في كبرى الدوريات العالمية',
        'تفسير العلاقة بين المادة والإشعاع بأبحاث حظيت بإشادة ألبرت أينشتاين',
        'تخريج جيل كامل من علماء مصر ومن بينهم د. سميرة موسى',
        'تأليف كتب رائدة في تبسيط النسبية والعلم والحياة للقارئ العربي',
      ],
      en: [
        'Published 25 landmark papers in quantum theory and relativity',
        'Explored matter-radiation equivalence praised by Albert Einstein',
        'Mentored a generation of Egyptian physicists including Sameera Moussa',
        'Authored lucid Arabic introductions to relativity and scientific thought',
      ],
    },
    quote: {
      ar: '«العلوم الرياضية والطبيعية هي اللغة الكونية التي تبني بها الأمم نهضتها الحقيقية.»',
      en: '“Mathematics and physics form the universal language through which nations build true renaissance.”',
    },
    emblemGlyph: 'ع',
    palette: {
      primary: '#0ea5e9',
      secondary: '#0c1f30',
      glow: '#7dd3fc',
    },
    sculptureStyle: 'wave-cone',
    position: [-33.5, 0, 5.6],
    rotationY: Math.PI,
    focusDistance: 3.9,
  },

  // ===================== HALL 3: ICONS OF LITERATURE & ART =====================
  {
    id: 'naguib-mahfouz',
    hallId: 'literature',
    name: {
      ar: 'نجيب محفوظ',
      en: 'Naguib Mahfouz',
    },
    title: {
      ar: 'أديب نوبل وضمير الرواية العربية',
      en: 'Nobel Laureate & Master of the Arabic Novel',
    },
    era: {
      ar: 'الأدب الحديث · القاهرة المعاصرة',
      en: 'Modern Literature · 20th Century Cairo',
    },
    years: '1911 – 2006',
    accessionNo: 'EG-ART-01',
    biography: {
      ar: 'أول أديب عربي يفوز بجائزة نوبل في الأدب عام ١٩٨٨. حوّل أزقة القاهرة القديمة وحواري الجمالية إلى مرآة إنسانية عالمية، فأبدع «الثلاثية» و«أولاد حارتنا» و«زقاق المدق» و«الحرافيش»، راسماً تحولات المجتمع المصري خلال قرن كامل بعمق فلسفي فريد.',
      en: 'The first Arab writer awarded the Nobel Prize in Literature (1988), Naguib Mahfouz transformed the alleyways of historic Cairo into a timeless human mirror. Through masterpieces like The Cairo Trilogy and Children of Gebelawi, he chronicled a century of Egyptian life.',
    },
    achievements: {
      ar: [
        'جائزة نوبل في الأدب عام ١٩٨٨ تقديراً لفن الرواية العربية ذي البعد الإنساني',
        'إبداع ثلاثية القاهرة (بين القصرين، قصر الشوق، السكرية)',
        'تأليف أكثر من ٣٥ رواية و١٥ مجموعة قصصية تُرجمت لعشرات اللغات',
        'إثراء السينما المصرية بعشرات الأعمال المقتبسة عن رواياته الخالدة',
      ],
      en: [
        'Awarded the 1988 Nobel Prize in Literature',
        'Authored the monumental Cairo Trilogy',
        'Wrote over 35 novels and 15 short-story collections translated worldwide',
        'Shaped classic Egyptian cinema through numerous film adaptations',
      ],
    },
    quote: {
      ar: '«الوطن ليس مجرد أرض نعيش عليها، بل هو الزمن والذاكرة والأحلام التي نتقاسمها.»',
      en: '“Homeland is not merely ground beneath our feet; it is the time, memory, and dreams we share.”',
    },
    portraitUrl: '/src/assets/images/portrait_naguib_mahfouz_1798564663190.jpg',
    emblemGlyph: 'ن',
    palette: {
      primary: '#d97706',
      secondary: '#3c2415',
      glow: '#fbbf24',
    },
    sculptureStyle: 'literary-quill',
    position: [24.5, 0, -5.6],
    rotationY: 0,
    focusDistance: 3.9,
  },
  {
    id: 'umm-kulthum',
    hallId: 'literature',
    name: {
      ar: 'أم كلثوم',
      en: 'Umm Kulthum',
    },
    title: {
      ar: 'كوكب الشرق وصوت مصر الخالد',
      en: 'Star of the East & Voice of Egypt',
    },
    era: {
      ar: 'العصر الذهبي للطرب العربي',
      en: 'Golden Age of Arabic Music',
    },
    years: '1898 – 1975',
    accessionNo: 'EG-ART-02',
    biography: {
      ar: 'ظاهرة فنية وإنسانية لم تتكرر في تاريخ الغناء العربي والعالمي. جمع صوتها القوي العذب بين إحكام المقامات الشرقية وفصاحة القصيدة العربية، فوحدت وجدان العالم العربي مساء أول خميس من كل شهر بأعمال خالدة مثل «الأطلال» و«إنت عمري».',
      en: 'An unmatched vocal icon of the twentieth century, Umm Kulthum united technical mastery of classical Arabic maqam with unmatched poetic resonance. On the first Thursday of every month, her live concerts transfixed millions across the Arab world with timeless works like Al-Atlal.',
    },
    achievements: {
      ar: [
        'إحياء أمسيات الخميس الأول من كل شهر لعقود عبر أثير الإذاعة المصرية',
        'غناء أروع قصائد شوقي وإبراهيم ناجي ورامي بألحان السنباطي وعبد الوهاب',
        'حفلات أسطورية عالمية أبرزها حفل مسرح الأولمبيا بباريس لدعم المجهود الوطني',
        'الحفاظ على الذائقة الموسيقية الرفيعة وتطوير القصيدة والمنولوج الشرقي',
      ],
      en: [
        'Anchored historic monthly radio concerts for decades',
        'Immortalized poetry by Shawqi, Nagi, and Rami with master composers',
        'Performed legendary international concerts including Paris Olympia',
        'Elevated classical Arabic song into a universal heritage art form',
      ],
    },
    quote: {
      ar: '«ما دام هناك قلب يتذوّق الجمال وأذن تصغي للصدق، سيبقى الغناء روح الإنسان.»',
      en: '“As long as a heart savors beauty and an ear listens for truth, song remains humanity’s soul.”',
    },
    portraitUrl: '/src/assets/images/portrait_umm_kulthum_1798564663306.jpg',
    emblemGlyph: 'أ',
    palette: {
      primary: '#f59e0b',
      secondary: '#4a1820',
      glow: '#fcd34d',
    },
    sculptureStyle: 'acoustic-arch',
    position: [24.5, 0, 5.6],
    rotationY: Math.PI,
    focusDistance: 3.9,
  },
  {
    id: 'mahmoud-mokhtar',
    hallId: 'literature',
    name: {
      ar: 'محمود مختار',
      en: 'Mahmoud Mokhtar',
    },
    title: {
      ar: 'رائد فن النحت المصري الحديث',
      en: 'Pioneer of Modern Egyptian Sculpture',
    },
    era: {
      ar: 'نهضة الفنون التشكيلية · أوائل القرن العشرين',
      en: 'Modern Art Revival · Early 20th Century',
    },
    years: '1891 – 1934',
    accessionNo: 'EG-ART-03',
    biography: {
      ar: 'أول من أيقظ روح النحت المصري الأصيل بعد قرون طويلة، مازجاً بين نقاء الكتلة الفرعونية وحداثة المدرسة الأوروبية. جسّد حلم الأمة المصرية في تمثال «نهضة مصر» الجرانيتي المهيب أمام جامعة القاهرة، وتفرّد بأعماله البرونزية المعبّرة عن المرأة والريف والريح.',
      en: 'Mahmoud Mokhtar awakened Egypt’s sculptural heritage for the modern age, fusing pharaonic monumental clarity with contemporary lyricism. His towering granite Nahdet Misr (Egypt’s Awakening) stands as a defining civic emblem near Cairo University.',
    },
    achievements: {
      ar: [
        'نحت تمثال «نهضة مصر» الشهير من الجرانيت الوردي كرمز للنهضة الوطنية',
        'إبداع أعمال برونزية خالدة مثل «رياح الخماسين» و«ابن البلد» و«كليوباترا»',
        'نيل الميدالية الذهبية في صالون باريس العالمي عام ١٩٢٩',
        'تأسيس مدرسة النحت المصري المعاصر التي ربطت الحاضر بعبقرية الأجداد',
      ],
      en: [
        'Sculpted the monumental pink-granite Nahdet Misr statue',
        'Created iconic bronze works including Khamseen Wind and Ibn El-Balad',
        'Awarded the Gold Medal at the 1929 Paris Salon',
        'Established the modern Egyptian school of monumental sculpture',
      ],
    },
    quote: {
      ar: '«كل حجر في أرض مصر يحمل ذاكرةً ننتظر أن نمنحها صوتاً وصورةً جديدة.»',
      en: '“Every stone in the soil of Egypt holds a memory waiting for a new voice and form.”',
    },
    emblemGlyph: 'م',
    palette: {
      primary: '#ca8a04',
      secondary: '#36271d',
      glow: '#fde047',
    },
    sculptureStyle: 'sculpted-monolith',
    position: [33.5, 0, -5.6],
    rotationY: 0,
    focusDistance: 3.9,
  },
  {
    id: 'taha-hussein',
    hallId: 'literature',
    name: {
      ar: 'طه حسين',
      en: 'Taha Hussein',
    },
    title: {
      ar: 'عميد الأدب العربي ورائد التنوير والتعليم',
      en: 'Dean of Arabic Literature & Educator',
    },
    era: {
      ar: 'عصر النهضة والتنوير الحديث',
      en: 'Modern Enlightenment · 20th Century',
    },
    years: '1889 – 1973',
    accessionNo: 'EG-ART-04',
    biography: {
      ar: 'قهَر فقدان البصر في طفولته ليصبح أبرز عقول التنوير العربي في القرن العشرين. خطّ سيرته الذاتية البديعة «الأيام»، وترأس وزارة المعارف فأطلق مبدأ أن «التعليم كالماء والهواء»، مما فتح أبواب المدارس والجامعات لملايين المصريين.',
      en: 'Overcoming blindness in early childhood, Taha Hussein became the defining intellect of modern Arabic enlightenment. Author of the beloved memoir The Days, he championed universal education as Minister of Knowledge, proclaiming it as vital as water and air.',
    },
    achievements: {
      ar: [
        'إقرار مجانية التعليم كحق أصيل لكل مواطن مصري',
        'تأليف رائعته الخالدة «الأيام» و«دعاء الكروان» و«مستقبل الثقافة في مصر»',
        'رئاسة جامعة الإسكندرية وترسيخ أسس البحث الأكاديمي الحر',
        'ترشيحه لجائزة نوبل في الأدب أربع عشرة مرة تقديراً لإنتاجه الموسوعي',
      ],
      en: [
        'Championed free universal education as a fundamental citizen right',
        'Authored classics including The Days and The Call of the Curlew',
        'Served as founding rector of Alexandria University',
        'Nominated fourteen times for the Nobel Prize in Literature',
      ],
    },
    quote: {
      ar: '«التعليم حق لكل إنسان، كالماء الذي نشربه والهواء الذي نتنفسه.»',
      en: '“Education is a right for every human being, like the water we drink and the air we breathe.”',
    },
    emblemGlyph: 'ط',
    palette: {
      primary: '#e59a32',
      secondary: '#2d1e17',
      glow: '#fed7aa',
    },
    sculptureStyle: 'beacon-book',
    position: [33.5, 0, 5.6],
    rotationY: Math.PI,
    focusDistance: 3.9,
  },
];

export const FIGURES_BY_ID: Record<string, HistoricalFigure> = Object.fromEntries(
  FIGURES.map((f) => [f.id, f]),
);
