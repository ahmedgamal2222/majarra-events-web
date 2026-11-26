// lib/formTemplates.ts
// أنواع الاستمارة والقوالب الجاهزة المشتركة بين استوديو الاستمارات ولوحة الإدارة
// (بدون أي اعتماد على مكتبات خارجية — متوافق مع Next.js static export)

export type StudioFieldType =
  | 'text' | 'email' | 'tel' | 'number' | 'textarea'
  | 'select' | 'checkbox' | 'date' | 'url' | 'file';

export interface StudioField {
  key: string;
  label: string;
  type: StudioFieldType | string;
  required: boolean;
  placeholder?: string;
  options?: string[];
  width?: 'full' | 'half';
}

export interface StudioForm {
  id?: number;
  title: string;
  slug: string;
  description: string;
  submit_label: string;
  success_message: string;
  is_published: number;
  fields: StudioField[];
  created_at?: string;
  updated_at?: string;
  submissions_count?: number;
}

export interface StudioSubmission {
  id: number;
  form_id: number;
  form_slug: string;
  data: Record<string, any>;
  created_at: string;
}

export const FIELD_TYPE_OPTIONS: { value: StudioFieldType; label: string }[] = [
  { value: 'text', label: 'نص' },
  { value: 'email', label: 'بريد إلكتروني' },
  { value: 'tel', label: 'هاتف' },
  { value: 'number', label: 'رقم' },
  { value: 'textarea', label: 'نص طويل' },
  { value: 'select', label: 'قائمة اختيار' },
  { value: 'checkbox', label: 'مربع موافقة' },
  { value: 'date', label: 'تاريخ' },
  { value: 'url', label: 'رابط' },
  { value: 'file', label: 'رفع صورة/ملف' },
];

export const defaultStudioFields = (): StudioField[] => ([
  { key: 'full_name', label: 'الاسم الكامل', type: 'text', required: true, placeholder: 'أدخل اسمك الكامل', options: [], width: 'half' },
  { key: 'phone', label: 'رقم الهاتف (واتساب)', type: 'tel', required: true, placeholder: '+963 9xx xxx xxx', options: [], width: 'half' },
  { key: 'email', label: 'البريد الإلكتروني', type: 'email', required: true, placeholder: 'example@email.com', options: [], width: 'half' },
  { key: 'city', label: 'المدينة / البلد', type: 'text', required: false, placeholder: 'دمشق، سوريا', options: [], width: 'half' },
  { key: 'notes', label: 'ملاحظات إضافية', type: 'textarea', required: false, placeholder: 'أي معلومات تود إضافتها', options: [], width: 'full' },
  { key: 'consent', label: 'أوافق على معالجة بياناتي وفق سياسة الخصوصية', type: 'checkbox', required: true, placeholder: '', options: [], width: 'full' },
]);

export const emptyStudioForm = (): StudioForm => ({
  id: 0,
  title: '',
  slug: '',
  description: '',
  submit_label: 'إرسال',
  success_message: '✅ تم إرسال الاستمارة بنجاح، شكراً لك!',
  is_published: 1,
  fields: defaultStudioFields(),
});

// ⚡ قالب جاهز: استمارة التسجيل / مطابقة المواهب مع الشركات المشاركة
export const TALENT_REGISTRATION_TEMPLATE: StudioForm = {
  title: 'استمارة التسجيل — فرص العمل والمطابقة مع الشركات',
  slug: 'talent-registration',
  description: 'ساعدنا في مطابقة مهاراتك مع الفرص المتاحة لدى الشركات المشاركة في القمة. عبّئ الحقول بدقة — الحقول المعلّمة بـ * إلزامية، وتُستخدم إجاباتك لأغراض المطابقة فقط.',
  submit_label: 'إرسال طلب التسجيل',
  success_message: '✅ تم استلام طلبك بنجاح! سنطابق بياناتك مع الشركات المشاركة ونتواصل معك عند وجود فرصة مناسبة.',
  is_published: 1,
  fields: [
    { key: 'full_name', label: 'الاسم الكامل', type: 'text', required: true, placeholder: 'أدخل اسمك الكامل', options: [], width: 'half' },
    { key: 'phone', label: 'رقم الهاتف (واتساب)', type: 'tel', required: true, placeholder: '+963 9xx xxx xxx', options: [], width: 'half' },
    { key: 'email', label: 'البريد الإلكتروني', type: 'email', required: true, placeholder: 'example@email.com', options: [], width: 'half' },
    { key: 'location', label: 'المدينة / البلد الحالي', type: 'text', required: true, placeholder: 'مثال: دمشق، سوريا', options: [], width: 'half' },
    {
      key: 'specialty', label: 'التخصص الرئيسي', type: 'select', required: true, placeholder: '', width: 'full',
      options: [
        'تطوير الويب (Frontend / Backend / Full Stack)', 'تطوير تطبيقات الموبايل', 'الذكاء الاصطناعي وتعلّم الآلة',
        'علم البيانات وتحليلها', 'الأمن السيبراني', 'DevOps والحوسبة السحابية', 'إدارة المنتجات', 'تصميم UI/UX',
        'التصميم الجرافيكي والهوية البصرية', 'التسويق الرقمي وإدارة المحتوى', 'كتابة المحتوى والتحرير',
        'إنتاج الفيديو والمونتاج', 'المبيعات وتطوير الأعمال', 'إدارة المشاريع', 'المحاسبة والمالية',
        'الموارد البشرية', 'خدمة العملاء والدعم الفني', 'ريادة الأعمال وإدارة الشركات الناشئة', 'غير ذلك',
      ],
    },
    { key: 'experience', label: 'سنوات الخبرة', type: 'select', required: true, placeholder: '', options: ['بلا خبرة', 'أقل من سنتين', '٢–٥ سنوات', 'أكثر من ٥ سنوات'], width: 'half' },
    { key: 'portfolio_url', label: 'رابط أعمالك أو LinkedIn أو GitHub أو Behance (اختياري)', type: 'url', required: false, placeholder: 'https://linkedin.com/in/username', options: [], width: 'half' },
    { key: 'opportunity_type', label: 'ما نوع الفرصة التي تبحث عنها؟', type: 'select', required: true, placeholder: '', options: ['دوام كامل', 'دوام جزئي', 'عن بُعد', 'تدريب'], width: 'half' },
    { key: 'attendance_mode', label: 'هل تحضر حضورياً أم تريد خيار المشاركة عن بُعد؟', type: 'select', required: true, placeholder: '', options: ['حضورياً', 'عن بُعد', 'كلاهما (مرن)'], width: 'half' },
    { key: 'top_skill', label: 'جملة واحدة: ما أقوى شيء تجيده؟ (تُستخدم في المطابقة)', type: 'textarea', required: true, placeholder: 'مثال: أبني واجهات React سريعة وقابلة للتوسع', options: [], width: 'full' },
    { key: 'heard_about', label: 'كيف عرفت بالفعالية؟', type: 'select', required: true, placeholder: '', options: ['وسائل التواصل الاجتماعي', 'صديق أو زميل', 'شركة أو مؤسسة', 'إعلان أو مقال', 'فعالية سابقة', 'غير ذلك'], width: 'half' },
    { key: 'data_consent', label: 'أوافق على مشاركة بياناتي مع الشركات المشاركة في الفعالية', type: 'checkbox', required: true, placeholder: '', options: [], width: 'full' },
  ],
};

// ⚡ قالب جاهز: استمارة شكوى / مطابقة
export const COMPLAINT_TEMPLATE: StudioForm = {
  title: 'استمارة الشكاوى وطلبات المطابقة',
  slug: 'complaint-matching',
  description: 'استخدم هذه الاستمارة لتقديم شكوى أو اقتراح أو طلب مطابقة. تُراجع الطلبات خلال ٣ أيام عمل، وتُستخدم بياناتك لمعالجة الطلب والتواصل معك فقط.',
  submit_label: 'إرسال الطلب',
  success_message: '✅ تم استلام طلبك وتسجيله برقم متابعة. سنتواصل معك خلال ٣ أيام عمل.',
  is_published: 1,
  fields: [
    { key: 'full_name', label: 'الاسم الكامل', type: 'text', required: true, placeholder: 'أدخل اسمك الكامل', options: [], width: 'half' },
    { key: 'phone', label: 'رقم الهاتف', type: 'tel', required: true, placeholder: '+963 9xx xxx xxx', options: [], width: 'half' },
    { key: 'email', label: 'البريد الإلكتروني', type: 'email', required: true, placeholder: 'example@email.com', options: [], width: 'half' },
    { key: 'organization', label: 'الجهة / المؤسسة (إن وجدت)', type: 'text', required: false, placeholder: 'اسم الجهة', options: [], width: 'half' },
    {
      key: 'request_type', label: 'نوع الطلب', type: 'select', required: true, placeholder: '', width: 'half',
      options: ['شكوى', 'اقتراح', 'استفسار', 'طلب مطابقة', 'طلب تعويض'],
    },
    { key: 'against_party', label: 'الجهة أو الشخص المعني', type: 'text', required: false, placeholder: 'اسم الجهة/الشخص', options: [], width: 'half' },
    { key: 'subject', label: 'موضوع الطلب', type: 'text', required: true, placeholder: 'عنوان مختصر للطلب', options: [], width: 'full' },
    { key: 'details', label: 'تفاصيل الطلب', type: 'textarea', required: true, placeholder: 'اشرح الموضوع بالتفصيل مع التواريخ إن أمكن', options: [], width: 'full' },
    { key: 'incident_date', label: 'تاريخ الواقعة', type: 'date', required: false, placeholder: '', options: [], width: 'half' },
    { key: 'priority', label: 'درجة الأهمية', type: 'select', required: false, placeholder: '', options: ['عادية', 'مهمة', 'عاجلة جداً'], width: 'half' },
    { key: 'attachment', label: 'مرفق أو صورة توضيحية (اختياري)', type: 'file', required: false, placeholder: 'PNG/JPG — حتى 2MB', options: [], width: 'full' },
    { key: 'data_consent', label: 'أوافق على معالجة بياناتي للتواصل والتحقق من الطلب', type: 'checkbox', required: true, placeholder: '', options: [], width: 'full' },
  ],
};

export const FORM_TEMPLATES: { key: string; label: string; icon: string; template: StudioForm }[] = [
  { key: 'talent', label: 'استمارة تسجيل/مطابقة', icon: '🎯', template: TALENT_REGISTRATION_TEMPLATE },
  { key: 'complaint', label: 'استمارة شكوى/مطابقة', icon: '🧾', template: COMPLAINT_TEMPLATE },
];

// اقتراحات جاهزة تُرسل للذكاء الاصطناعي كوصف مبدئي
export const AI_FORM_PRESETS: { key: string; label: string; icon: string; prompt: string }[] = [
  {
    key: 'talent',
    label: 'تسجيل / مطابقة مواهب',
    icon: '🎯',
    prompt: 'استمارة تسجيل ومطابقة مواهب مع الشركات المشاركة في قمة علمية. تحتاج: الاسم، الهاتف/واتساب، البريد، المدينة، التخصص، سنوات الخبرة، رابط الأعمال، نوع الفرصة المطلوبة، أقوى مهارة بجملة، موافقة على مشاركة البيانات.',
  },
  {
    key: 'complaint',
    label: 'شكوى / مطابقة',
    icon: '🧾',
    prompt: 'استمارة شكوى ومطابقة رسمية: بيانات مقدّم الطلب، نوع الطلب (شكوى/اقتراح/استفسار/طلب مطابقة)، الجهة المعنية، الموضوع، التفاصيل، تاريخ الواقعة، درجة الأهمية، مرفق اختياري، وموافقة على معالجة البيانات.',
  },
  {
    key: 'event',
    label: 'تسجيل حضور فعالية',
    icon: '🎟️',
    prompt: 'استمارة تسجيل حضور فعالية: الاسم، الهاتف، البريد، المؤسسة، الصفة (طالب/باحث/ريادي/مستثمر)، عدد المرافقين، الجلسات التي ترغب بحضورها، احتياجات خاصة أو غذائية، والموافقة على شروط المشاركة.',
  },
  {
    key: 'volunteer',
    label: 'تسجيل متطوعين',
    icon: '🤝',
    prompt: 'استمارة تسجيل متطوعين في فعالية: بيانات التواصل، مجال التطوع المفضل، المهارات، الأوقات المتاحة، اللغات، خبرة سابقة في التطوع، وسؤال عن سبب الرغبة بالمشاركة.',
  },
];

/** يحوّل أي قالب إلى نسخة قابلة للتعديل دون مشاركة المراجع */
export function cloneForm(form: StudioForm): StudioForm {
  return {
    ...form,
    fields: (form.fields || []).map((field) => ({
      ...field,
      options: [...(field.options || [])],
    })),
  };
}

