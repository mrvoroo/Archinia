/** ترتيب عرض الصور: 1 مخططات، 2 قطاعات، 3 واجهات، 4 ثري دي */
export const IMAGE_CATEGORY_ORDER = ["plans", "sections", "facades", "3d"] as const;
export type ImageCategory = (typeof IMAGE_CATEGORY_ORDER)[number];

export const IMAGE_CATEGORY_LABELS: Record<ImageCategory, { ar: string; en: string }> = {
  plans: { ar: "مخططات", en: "Plans" },
  sections: { ar: "قطاعات", en: "Sections" },
  facades: { ar: "واجهات", en: "Facades" },
  "3d": { ar: "3D", en: "3D" },
};

/** برامج شائعة في المجال المعماري */
export const SOFTWARE_LIST = [
  "AutoCAD",
  "Revit",
  "SketchUp",
  "Lumion",
  "Enscape",
  "V-Ray",
  "3ds Max",
  "Rhino",
  "Grasshopper",
  "ArchiCAD",
  "Vectorworks",
  "Adobe Photoshop",
  "Adobe Illustrator",
  "Adobe InDesign",
  "Corona",
  "Twinmotion",
  "Blender",
  "Cinema 4D",
  "Other",
] as const;

/** مواد بناء/تشطيب — مفتاح للتخزين + تسمية حسب اللغة */
export const MATERIALS_LIST: { id: string; ar: string; en: string }[] = [
  { id: "stone", ar: "حجر", en: "Stone" },
  { id: "wood", ar: "خشب", en: "Wood" },
  { id: "paint", ar: "دهان", en: "Paint" },
  { id: "ceramic", ar: "سيراميك", en: "Ceramic" },
  { id: "marble", ar: "رخام", en: "Marble" },
  { id: "glass", ar: "زجاج", en: "Glass" },
  { id: "metal", ar: "حديد", en: "Metal" },
  { id: "concrete", ar: "خرسانة", en: "Concrete" },
  { id: "brick", ar: "طوب", en: "Brick" },
  { id: "aluminum", ar: "ألمنيوم", en: "Aluminum" },
  { id: "granite", ar: "جرانيت", en: "Granite" },
  { id: "parquet", ar: "باركيه", en: "Parquet" },
  { id: "plaster", ar: "جص", en: "Plaster" },
  { id: "other", ar: "أخرى", en: "Other" },
];

/** أنواع المشاريع في المجال */
export const PROJECT_TYPE_VALUES = [
  "architectural",
  "interior_design",
  "urban_planning",
  "landscape",
  "restoration",
  "residential",
  "commercial",
  "cultural",
  "educational",
  "health",
  "recreational",
  "concept",
  "competition",
  "other",
] as const;

export const PROJECT_TYPE_LABELS: Record<(typeof PROJECT_TYPE_VALUES)[number], { ar: string; en: string }> = {
  architectural: { ar: "معماري", en: "Architectural" },
  interior_design: { ar: "تصميم داخلي", en: "Interior Design" },
  urban_planning: { ar: "تخطيط حضري", en: "Urban Planning" },
  landscape: { ar: "تنسيق مواقع", en: "Landscape" },
  restoration: { ar: "ترميم", en: "Restoration" },
  residential: { ar: "سكني", en: "Residential" },
  commercial: { ar: "تجاري", en: "Commercial" },
  cultural: { ar: "ثقافي", en: "Cultural" },
  educational: { ar: "تعليمي", en: "Educational" },
  health: { ar: "صحي", en: "Health" },
  recreational: { ar: "ترفيهي", en: "Recreational" },
  concept: { ar: "مفهوم / فكرة", en: "Concept" },
  competition: { ar: "مسابقة", en: "Competition" },
  other: { ar: "أخرى", en: "Other" },
};

/** طراز المشروع المعماري */
export const PROJECT_STYLE_VALUES = [
  "najdi",
  "salmani",
  "urban",
  "modern",
  "classic",
  "neo_classic",
  "contemporary",
  "traditional",
  "minimalist",
  "other",
] as const;

export const PROJECT_STYLE_LABELS: Record<(typeof PROJECT_STYLE_VALUES)[number], { ar: string; en: string }> = {
  najdi: { ar: "نجدي", en: "Najdi" },
  salmani: { ar: "سلماني", en: "Salmani" },
  urban: { ar: "حضري", en: "Urban" },
  modern: { ar: "حديث", en: "Modern" },
  classic: { ar: "كلاسيك", en: "Classic" },
  neo_classic: { ar: "نيو كلاسيك", en: "Neo-classic" },
  contemporary: { ar: "معاصر / مودرن", en: "Contemporary" },
  traditional: { ar: "تقليدي", en: "Traditional" },
  minimalist: { ar: "مينيمال", en: "Minimalist" },
  other: { ar: "أخرى", en: "Other" },
};

/** وحدات المساحة للمشاريع المعمارية */
export const AREA_UNITS = [
  { id: "m2", ar: "م²", en: "m²", symbol: "m²" },
  { id: "cm2", ar: "سم²", en: "cm²", symbol: "cm²" },
  { id: "km2", ar: "كم²", en: "km²", symbol: "km²" },
  { id: "ha", ar: "هكتار", en: "ha", symbol: "ha" },
  { id: "ft2", ar: "قدم²", en: "ft²", symbol: "ft²" },
  { id: "acre", ar: "أكر", en: "acre", symbol: "acre" },
  { id: "yd2", ar: "يارد²", en: "yd²", symbol: "yd²" },
  { id: "in2", ar: "بوصة²", en: "in²", symbol: "in²" },
  { id: "dm2", ar: "دسم²", en: "dm²", symbol: "dm²" },
  { id: "mm2", ar: "مم²", en: "mm²", symbol: "mm²" },
  { id: "dunam", ar: "دونم", en: "dunam", symbol: "dunam" },
  { id: "feddan", ar: "فدان", en: "feddan", symbol: "feddan" },
  { id: "other", ar: "أخرى", en: "other", symbol: "" },
] as const;

export type AreaUnitId = (typeof AREA_UNITS)[number]["id"];
