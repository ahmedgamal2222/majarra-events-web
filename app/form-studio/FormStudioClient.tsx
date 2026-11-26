'use client';
// app/form-studio/FormStudioClient.tsx — استوديو الاستمارات بالذكاء الاصطناعي
import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import FormPreview from './FormPreview';
import FormFieldsEditor from './FormFieldsEditor';
import {
  AI_FORM_PRESETS, FORM_TEMPLATES, cloneForm, emptyStudioForm,
  type StudioForm, type StudioSubmission,
} from '../../lib/formTemplates';
import {
  DEFAULT_STUDIO_BASE, getStudioBase, setStudioBase,
  clearStudioAuth, getStudioToken, getStudioUser, studioLogin,
  createForm, deleteForm, deleteSubmission, duplicateForm, fetchStudioHealth,
  generateFormWithAI, getPublicForm, listForms, listSubmissions,
  submitPublicForm, testSubmit, updateForm,
} from '../../lib/formStudioApi';

type Health = {
  ok: boolean; model: string; mode?: string; has_openrouter_key: boolean;
  auth_required: boolean; forms: number; submissions: number;
};

const card: React.CSSProperties = {
  background: 'var(--bg-card, #0b4248)',
  border: '1px solid rgba(20,184,166,0.22)',
  borderRadius: '1rem', padding: '1.15rem',
  boxShadow: '0 10px 30px rgba(0,0,0,0.18)',
};

const input: React.CSSProperties = {
  width: '100%', background: 'rgba(255,255,255,0.06)',
  border: '1px solid rgba(20,184,166,0.28)', borderRadius: '0.55rem',
  padding: '0.6rem 0.8rem', color: 'var(--text, #e8eefc)',
  fontSize: '0.88rem', outline: 'none', fontFamily: 'inherit', colorScheme: 'dark',
};

const label: React.CSSProperties = {
  display: 'block', fontSize: '0.74rem', fontWeight: 700,
  color: 'var(--text-muted, #7fb8b1)', marginBottom: '0.28rem',
};

const btn = (variant: 'primary' | 'ghost' | 'danger' = 'ghost'): React.CSSProperties => ({
  border: variant === 'primary' ? 'none' : '1px solid rgba(20,184,166,0.35)',
  background: variant === 'primary'
    ? 'linear-gradient(135deg, var(--primary, #14b8a6), var(--primary-dark, #0f766e))'
    : variant === 'danger' ? 'rgba(239,68,68,0.12)' : 'rgba(255,255,255,0.05)',
  color: variant === 'primary' ? '#04211d' : variant === 'danger' ? '#fca5a5' : 'var(--text, #e8eefc)',
  borderColor: variant === 'danger' ? 'rgba(239,68,68,0.4)' : undefined,
  borderRadius: '0.5rem', padding: '0.5rem 0.95rem', fontSize: '0.82rem',
  fontWeight: 800, cursor: 'pointer', fontFamily: 'inherit',
});

const chip: React.CSSProperties = {
  background: 'rgba(20,184,166,0.12)', border: '1px solid rgba(20,184,166,0.35)',
  color: 'var(--text, #e8eefc)', borderRadius: 999, padding: '0.28rem 0.7rem',
  fontSize: '0.75rem', fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit',
};

export default function FormStudioClient() {
  const searchParams = useSearchParams();
  const fillSlug = searchParams?.get('fill') || '';
  if (fillSlug) return <PublicFill slug={fillSlug} />;
  return <StudioBuilder />;
}

// ══════════════════════════ الاستوديو ══════════════════════════
function StudioBuilder() {
  const [draft, setDraft] = useState<StudioForm>(() => emptyStudioForm());
  const [forms, setForms] = useState<StudioForm[]>([]);
  const [formsLoading, setFormsLoading] = useState(true);
  const [health, setHealth] = useState<Health | null>(null);
  const [base, setBase] = useState(DEFAULT_STUDIO_BASE);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const [aiPrompt, setAiPrompt] = useState('');
  const [aiTemplate, setAiTemplate] = useState('');
  const [fieldCount, setFieldCount] = useState(8);
  const [aiModel, setAiModel] = useState('deepseek/deepseek-v4.1-flash-1017');
  const [generating, setGenerating] = useState(false);

  const [values, setValues] = useState<Record<string, any>>({});
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const [subs, setSubs] = useState<StudioSubmission[]>([]);
  const [subsLoading, setSubsLoading] = useState(false);
  const [showSubs, setShowSubs] = useState(false);
  const [origin, setOrigin] = useState('');

  // جلسة الأدمن (نفس توكن لوحة الإدارة)
  const [token, setToken] = useState('');
  const [user, setUser] = useState<{ name?: string; email?: string; role?: string } | null>(null);
  const [showLogin, setShowLogin] = useState(false);
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginBusy, setLoginBusy] = useState(false);

  const flash = (message: string) => {
    setNotice(message);
    window.setTimeout(() => setNotice(''), 4000);
  };

  const refresh = useCallback(async () => {
    const currentToken = getStudioToken();
    setToken(currentToken);
    setUser(getStudioUser());
    setFormsLoading(true);

    try {
      const healthResult = await fetchStudioHealth();
      setHealth(healthResult.data);
      setError('');

      if (healthResult.data.auth_required && !currentToken) {
        setForms([]);
        setShowLogin(true);
        return;
      }

      const list = await listForms();
      setForms(list);
      setShowLogin(false);
    } catch (err: any) {
      if (err?.status === 401) {
        setShowLogin(true);
        setForms([]);
      } else {
        setError(err?.message || 'تعذّر الاتصال بسيرفر الاستمارات');
      }
    } finally {
      setFormsLoading(false);
    }
  }, []);

  useEffect(() => {
    setBase(getStudioBase());
    setOrigin(window.location.origin);
    refresh();
  }, [refresh]);

  // أي طلب يعيد 401 يفتح شاشة الدخول تلقائياً
  useEffect(() => {
    const handler = () => setShowLogin(true);
    window.addEventListener('studio-unauthorized', handler);
    return () => window.removeEventListener('studio-unauthorized', handler);
  }, []);

  const canWrite = !health?.auth_required || Boolean(token);

  const login = async () => {
    if (!loginEmail.trim() || !loginPassword) {
      setError('أدخل البريد الإلكتروني وكلمة المرور');
      return;
    }
    setLoginBusy(true);
    setError('');
    try {
      await studioLogin(loginEmail.trim(), loginPassword);
      setLoginPassword('');
      await refresh();
      flash('✅ تم تسجيل الدخول — يمكنك الآن التوليد والحفظ');
    } catch (err: any) {
      setError(err?.message || 'فشل تسجيل الدخول');
    } finally {
      setLoginBusy(false);
    }
  };

  const logout = () => {
    clearStudioAuth();
    setToken('');
    setUser(null);
    setDraft(emptyStudioForm());
    setForms([]);
    setSubs([]);
    setShowSubs(false);
    setShowLogin(true);
    setNotice('تم تسجيل الخروج');
    refresh();
  };

  const changeBase = () => {
    const next = window.prompt('عنوان سيرفر الاستمارات (مثال: http://localhost:8788)', base);
    if (next === null) return;
    setStudioBase(next);
    setBase(getStudioBase());
    refresh();
  };

  const newForm = (templateKey?: string) => {
    const found = FORM_TEMPLATES.find((item) => item.key === templateKey);
    setDraft(found ? cloneForm(found.template) : emptyStudioForm());
    setValues({});
    setSuccessMsg(null);
    setShowSubs(false);
    setSubs([]);
    setError('');
    flash(found ? `${found.icon} تم تحميل القالب: ${found.label}` : '➕ استمارة جديدة جاهزة للتعديل');
    document.getElementById('fs-editor')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const loadForm = (form: StudioForm) => {
    setDraft(cloneForm(form));
    setValues({});
    setSuccessMsg(null);
    setShowSubs(false);
    setSubs([]);
    flash(`✏️ جارٍ تعديل: ${form.title}`);
    document.getElementById('fs-editor')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const save = async (silent = false): Promise<StudioForm | null> => {
    if (!draft.title.trim()) { setError('عنوان الاستمارة مطلوب'); return null; }
    if (!draft.fields.length) { setError('أضف حقلاً واحداً على الأقل'); return null; }

    setSaving(true);
    setError('');
    try {
      const payload: StudioForm = {
        ...draft,
        title: draft.title.trim(),
        slug: (draft.slug || draft.title).trim(),
        fields: draft.fields.map((field, index) => ({
          ...field,
          key: (field.key || `field_${index + 1}`).replace(/[^\w-]/g, '_'),
        })),
      };
      const result = draft.id
        ? await updateForm(Number(draft.id), payload)
        : await createForm(payload);

      const saved = result.data;
      setDraft(cloneForm(saved));
      await refresh();
      if (!silent) flash(result.message || '✅ تم حفظ الاستمارة');
      return saved;
    } catch (err: any) {
      setError(err?.message || 'فشل الحفظ');
      return null;
    } finally {
      setSaving(false);
    }
  };

  const generate = async () => {
    if (aiPrompt.trim().length < 10) {
      setError('اكتب وصفاً للاستمارة أولاً (10 أحرف على الأقل)');
      return;
    }
    setGenerating(true);
    setError('');
    setSuccessMsg(null);
    try {
      const result = await generateFormWithAI({
        description: aiPrompt.trim(),
        template: aiTemplate || undefined,
        fieldCount,
        model: aiModel,
      });
      const currentId = draft.id || 0;
      setDraft({
        ...cloneForm(result.form),
        id: currentId,
        slug: draft.slug || result.form.slug,
        is_published: draft.is_published ?? 1,
      });
      setValues({});
      const tokens = result.usage?.total_tokens ? ` · ${result.usage.total_tokens} توكن` : '';
      flash(`✨ تم توليد ${result.form.fields.length} حقلاً عبر ${result.model.replace('deepseek/', '')}${tokens}`);
      document.getElementById('fs-editor')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } catch (err: any) {
      setError(err?.message || 'فشل توليد الاستمارة');
    } finally {
      setGenerating(false);
    }
  };

  const handlePreviewSubmit = async (vals: Record<string, any>) => {
    setSubmitting(true);
    setError('');
    try {
      let form = draft;
      if (!form.id) {
        const saved = await save(true);
        if (!saved) return;
        form = saved;
      }
      const result = await testSubmit(Number(form.id), vals);
      setSuccessMsg(result.message || form.success_message || '✅ تم إرسال الاستمارة');
      setValues({});
      await refresh();
      if (showSubs) await openSubs(form);
    } catch (err: any) {
      setError(err?.message || 'فشل إرسال الاستمارة');
    } finally {
      setSubmitting(false);
    }
  };

  const openSubs = async (form: StudioForm) => {
    if (!form.id) return;
    setShowSubs(true);
    setSubsLoading(true);
    setError('');
    try {
      const result = await listSubmissions(Number(form.id));
      setSubs(result.data.submissions || []);
    } catch (err: any) {
      setError(err?.message || 'فشل تحميل المشاركات');
      setSubs([]);
    } finally {
      setSubsLoading(false);
    }
  };

  const removeForm = async (form: StudioForm) => {
    if (!form.id) return;
    if (!window.confirm(`حذف الاستمارة «${form.title}» وجميع مشاركاتها؟`)) return;
    try {
      await deleteForm(Number(form.id));
      if (draft.id === form.id) newForm();
      await refresh();
      flash('🗑️ تم حذف الاستمارة');
    } catch (err: any) {
      setError(err?.message || 'فشل الحذف');
    }
  };

  const copyForm = async (form: StudioForm) => {
    if (!form.id) return;
    try {
      const result = await duplicateForm(Number(form.id));
      await refresh();
      setDraft(cloneForm(result.data));
      flash('📋 تم إنشاء نسخة قابلة للتعديل');
    } catch (err: any) {
      setError(err?.message || 'فشل النسخ');
    }
  };

  const removeSubmission = async (submissionId: number) => {
    if (!draft.id || !window.confirm('حذف هذه المشاركة؟')) return;
    try {
      await deleteSubmission(Number(draft.id), submissionId);
      setSubs((previous) => previous.filter((item) => item.id !== submissionId));
      await refresh();
      flash('🗑️ تم حذف المشاركة');
    } catch (err: any) {
      setError(err?.message || 'فشل الحذف');
    }
  };

  const shareUrl = (slug: string) => {
    if (!origin || !slug) return '';
    return `${origin}/form-studio/?fill=${encodeURIComponent(slug)}`;
  };

  const copyShare = async () => {
    if (!draft.slug) { setError('احفظ الاستمارة أولاً للحصول على رابط'); return; }
    const url = shareUrl(draft.slug);
    try {
      await navigator.clipboard.writeText(url);
      flash('🔗 تم نسخ رابط المشاركة');
    } catch {
      window.prompt('انسخ الرابط:', url);
    }
  };

  const exportCsv = () => {
    if (!subs.length) return;
    const fields = draft.fields || [];
    const header = [...fields.map((field) => field.label), 'التاريخ'];
    const rows = subs.map((submission) => [
      ...fields.map((field) => {
        const value = submission.data?.[field.key];
        return field.type === 'checkbox' ? (value ? 'نعم' : 'لا') : (value ?? '');
      }),
      new Date(submission.created_at).toLocaleString('ar-EG'),
    ]);
    const csv = '\ufeff' + [header, ...rows]
      .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const anchor = document.createElement('a');
    anchor.href = URL.createObjectURL(blob);
    anchor.download = `${draft.slug || 'form'}-submissions.csv`;
    anchor.click();
  };

  return (
    <div dir="rtl" style={{
      minHeight: '100vh',
      background: 'radial-gradient(ellipse at 50% -10%, rgba(20,184,166,.18), transparent 55%), var(--bg-dark,#052e33)',
      padding: '1.5rem 1rem 3rem',
      fontFamily: "'Cairo','Tajawal',system-ui,sans-serif",
      color: 'var(--text,#e8eefc)',
    }}>
      <style>{`
        .fs-layout{display:grid;grid-template-columns:minmax(0,1fr) minmax(340px,460px);gap:1rem;align-items:start}
        .fs-aside{position:sticky;top:1rem}
        @media(max-width:1024px){.fs-layout{grid-template-columns:1fr}.fs-aside{position:static}}
        .fs-link{color:var(--primary,#14b8a6);text-decoration:none;font-weight:800;font-size:.82rem}
        .fs-code{background:rgba(0,0,0,.28);border-radius:.35rem;padding:.1rem .35rem;direction:ltr;display:inline-block}
      `}</style>

      <div style={{ maxWidth: 1320, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <header style={{ display: 'flex', justifyContent: 'space-between', gap: 14, flexWrap: 'wrap', alignItems: 'center' }}>
          <div style={{ minWidth: 260, flex: 1 }}>
            <span style={{ display: 'inline-block', background: 'rgba(20,184,166,.14)', border: '1px solid rgba(20,184,166,.4)', color: 'var(--primary,#14b8a6)', borderRadius: 999, padding: '.2rem .75rem', fontSize: '.7rem', fontWeight: 800 }}>
              AI FORM STUDIO · DeepSeek Flash 4.1
            </span>
            <h1 style={{ margin: '.55rem 0 .25rem', fontSize: 'clamp(1.4rem,3vw,2rem)', fontWeight: 900, color: 'var(--heading,#fff)', lineHeight: 1.35 }}>
              استوديو الاستمارات بالذكاء الاصطناعي
            </h1>
            <p style={{ margin: 0, fontSize: '.88rem', color: 'var(--text-muted,#7fb8b1)', lineHeight: 1.8 }}>
              اكتب وصف الاستمارة (تسجيل، مطابقة، شكوى…) واضغط توليد — يُنشئ الذكاء الاصطناعي كل الحقول، ثم عدّلها، احفظها، وشارك رابط التعبئة.
            </p>
          </div>
          <div style={{ display: 'flex', gap: '.4rem', flexWrap: 'wrap' }}>
            <button style={btn('primary')} onClick={() => newForm()}>➕ استمارة جديدة</button>
            {FORM_TEMPLATES.map((template) => (
              <button key={template.key} style={btn()} onClick={() => newForm(template.key)}>
                {template.icon} {template.label}
              </button>
            ))}
            <a className="fs-link" href="/admin" style={{ alignSelf: 'center', padding: '0 .3rem' }}>← لوحة التحكم</a>
          </div>
        </header>

        <div style={{ ...card, padding: '.7rem .9rem', display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', fontSize: '.77rem' }}>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
            <span>🖥️ السيرفر: <code className="fs-code">{base}</code></span>
            <button style={{ ...chip, padding: '.18rem .55rem' }} onClick={changeBase}>تغيير</button>
            <span>{formsLoading ? '⏳ اتصال...' : health ? (health.mode === 'worker' ? '🟢 Worker/D1' : '🟢 محلي') : '🔴 غير متصل'}</span>
            <span>🤖 {health?.model || aiModel}</span>
            <span>{health?.has_openrouter_key ? '🔑 المفتاح مضبوط' : '⚠️ لا يوجد مفتاح OpenRouter'}</span>
            {health?.auth_required && (
              <span>{token ? `👤 ${user?.email || 'مسجّل الدخول'}` : '🔒 يتطلب تسجيل دخول'}</span>
            )}
            {health?.auth_required && token && (
              <button style={{ ...chip, padding: '.18rem .55rem' }} onClick={logout}>خروج</button>
            )}
          </div>
          <span>📋 {forms.length} استمارة · 📥 {health?.submissions ?? 0} مشاركة</span>
        </div>

        {error && (
          <div style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.4)', borderRadius: '.6rem', padding: '.7rem .9rem', color: '#fca5a5', fontSize: '.84rem' }}>
            ❌ {error}
          </div>
        )}
        {notice && (
          <div style={{ background: 'rgba(16,185,129,0.12)', border: '1px solid rgba(16,185,129,0.35)', borderRadius: '.6rem', padding: '.7rem .9rem', color: '#86efac', fontSize: '.84rem' }}>
            {notice}
          </div>
        )}

        {showLogin && (
          <section style={{
            ...card,
            border: '1px solid rgba(245,158,11,0.45)',
            background: 'linear-gradient(135deg, rgba(108,99,255,0.14), rgba(20,184,166,0.08))',
          }}>
            <h2 style={{ margin: 0, fontSize: '1.02rem', color: 'var(--heading,#fff)' }}>🔐 تسجيل الدخول إلى استوديو الاستمارات</h2>
            <p style={{ margin: '.35rem 0 .75rem', fontSize: '.8rem', color: 'var(--text-muted,#7fb8b1)', lineHeight: 1.9 }}>
              {health?.mode === 'worker'
                ? 'أنت متصل بسيرفر الإنتاج (D1). سجّل بحساب الأدمن نفسه لحفظ الاستمارات وتوليدها بالذكاء الاصطناعي.'
                : 'سجّل بحساب الأدمن للوصول إلى استماراتك.'}
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(190px,1fr))', gap: '.6rem', alignItems: 'end' }}>
              <div>
                <label style={label}>البريد الإلكتروني</label>
                <input
                  style={{ ...input, direction: 'ltr' }}
                  type="email"
                  autoComplete="username"
                  value={loginEmail}
                  onChange={(event) => setLoginEmail(event.target.value)}
                  placeholder="admin@example.com"
                />
              </div>
              <div>
                <label style={label}>كلمة المرور</label>
                <input
                  style={{ ...input, direction: 'ltr' }}
                  type="password"
                  autoComplete="current-password"
                  value={loginPassword}
                  onChange={(event) => setLoginPassword(event.target.value)}
                  onKeyDown={(event) => { if (event.key === 'Enter') login(); }}
                  placeholder="••••••••"
                />
              </div>
              <button
                style={{ ...btn('primary'), padding: '.6rem 1.4rem', opacity: loginBusy ? 0.7 : 1 }}
                onClick={login}
                disabled={loginBusy}
              >
                {loginBusy ? '⏳ جارٍ الدخول...' : '🔓 تسجيل الدخول'}
              </button>
            </div>
            <p style={{ margin: '.55rem 0 0', fontSize: '.7rem', color: 'var(--text-muted,#7fb8b1)' }}>
              يستخدم نفس جلسة لوحة الإدارة (admin_token) — إن كنت مسجلاً هناك مسبقاً سيتم الدخول تلقائياً.
            </p>
          </section>
        )}

        <div className="fs-layout">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', minWidth: 0 }}>
            <section style={card}>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap', alignItems: 'center', marginBottom: '.7rem' }}>
                <h2 style={{ margin: 0, fontSize: '1.02rem', color: 'var(--heading,#fff)' }}>✨ اكتب الوصف… وستحصل على الاستمارة</h2>
                <span style={{ fontSize: '.72rem', color: 'var(--text-muted,#7fb8b1)' }}>OpenRouter · DeepSeek</span>
              </div>
              <textarea
                style={{ ...input, minHeight: 118, lineHeight: 1.9, resize: 'vertical' }}
                value={aiPrompt}
                onChange={(event) => setAiPrompt(event.target.value)}
                placeholder="مثال: أريد استمارة تسجيل ومطابقة للمواهب مع الشركات المشاركة تتضمن الاسم والهاتف والبريد والتخصص وسنوات الخبرة ونوع الفرصة ورابط الأعمال وموافقة على مشاركة البيانات..."
              />
              <div style={{ display: 'flex', gap: '.35rem', flexWrap: 'wrap', marginTop: '.5rem' }}>
                {AI_FORM_PRESETS.map((preset) => (
                  <button key={preset.key} style={chip} onClick={() => { setAiPrompt(preset.prompt); setAiTemplate(preset.key); }}>
                    {preset.icon} {preset.label}
                  </button>
                ))}
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(150px,1fr))', gap: '.6rem', marginTop: '.75rem' }}>
                <div>
                  <label style={label}>نوع الاستمارة</label>
                  <select style={input} value={aiTemplate} onChange={(event) => setAiTemplate(event.target.value)}>
                    <option value="">تلقائي (حسب الوصف)</option>
                    {AI_FORM_PRESETS.map((preset) => (
                      <option key={preset.key} value={preset.key}>{preset.label}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label style={label}>عدد الحقول التقريبي</label>
                  <input
                    type="number" min={4} max={20} style={input} value={fieldCount}
                    onChange={(event) => setFieldCount(Math.min(20, Math.max(4, Number(event.target.value) || 8)))}
                  />
                </div>
                <div>
                  <label style={label}>الموديل</label>
                  <select style={input} value={aiModel} onChange={(event) => setAiModel(event.target.value)}>
                    <option value="deepseek/deepseek-v4.1-flash-1017">deepseek-flash 4.1 (V4.1 Flash 1017)</option>
                    <option value="deepseek/deepseek-flash-latest">DeepSeek Flash Latest</option>
                    <option value="deepseek/deepseek-chat">DeepSeek Chat (V3)</option>
                  </select>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '.6rem', marginTop: '.8rem', flexWrap: 'wrap' }}>
                <button style={{ ...btn('primary'), padding: '.62rem 1.3rem', opacity: generating || !canWrite ? 0.6 : 1 }} disabled={generating || !canWrite} onClick={generate}>
                  {generating ? '⏳ جارٍ التوليد...' : (canWrite ? '✨ ولّد الاستمارة الآن' : '🔐 سجّل الدخول للتوليد')}
                </button>
                <span style={{ fontSize: '.72rem', color: 'var(--text-muted,#7fb8b1)' }}>المفتاح محفوظ في السيرفر ولا يظهر في المتصفح.</span>
              </div>
            </section>

            <section id="fs-editor" style={card}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: '.75rem' }}>
                <h2 style={{ margin: 0, fontSize: '1.02rem', color: 'var(--heading,#fff)' }}>
                  📝 {draft.id ? `تعديل: ${draft.title || 'استمارة'}` : 'استمارة جديدة'}
                </h2>
                <div style={{ display: 'flex', gap: '.35rem', flexWrap: 'wrap' }}>
                  {draft.id ? (
                    <>
                      <button style={btn()} onClick={copyShare}>🔗 رابط المشاركة</button>
                      <button style={btn()} onClick={() => openSubs(draft)}>📥 المشاركات</button>
                      <button style={btn()} onClick={() => copyForm(draft)}>📄 نسخ</button>
                    </>
                  ) : null}
                  <button style={{ ...btn('primary'), opacity: saving || !canWrite ? 0.6 : 1 }} disabled={saving || !canWrite} onClick={() => save()}>
                    {saving ? '⏳ حفظ...' : '💾 حفظ'}
                  </button>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(210px,1fr))', gap: '.65rem' }}>
                <div>
                  <label style={label}>عنوان الاستمارة *</label>
                  <input
                    style={input}
                    value={draft.title}
                    onChange={(event) => setDraft({ ...draft, title: event.target.value })}
                    placeholder="مثال: استمارة التسجيل — فرص العمل والمطابقة"
                  />
                </div>
                <div>
                  <label style={label}>رابط الاستمارة (Slug)</label>
                  <input
                    style={{ ...input, direction: 'ltr' }}
                    value={draft.slug}
                    onChange={(event) => setDraft({ ...draft, slug: event.target.value.replace(/\s+/g, '-') })}
                    placeholder="talent-registration"
                  />
                </div>
                <div>
                  <label style={label}>نص زر الإرسال</label>
                  <input
                    style={input}
                    value={draft.submit_label}
                    onChange={(event) => setDraft({ ...draft, submit_label: event.target.value })}
                  />
                </div>
                <div>
                  <label style={label}>رسالة النجاح</label>
                  <input
                    style={input}
                    value={draft.success_message}
                    onChange={(event) => setDraft({ ...draft, success_message: event.target.value })}
                  />
                </div>
                <div style={{ gridColumn: '1 / -1' }}>
                  <label style={label}>الوصف (يظهر أعلى الاستمارة)</label>
                  <textarea
                    style={{ ...input, minHeight: 66, lineHeight: 1.8, resize: 'vertical' }}
                    value={draft.description}
                    onChange={(event) => setDraft({ ...draft, description: event.target.value })}
                    placeholder="وصف مختصر يوضح الغرض وطريقة استخدام البيانات..."
                  />
                </div>
                <label style={{ display: 'flex', alignItems: 'center', gap: '.45rem', fontSize: '.82rem', color: 'var(--text-muted,#9fb0c9)', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={!!draft.is_published}
                    onChange={(event) => setDraft({ ...draft, is_published: event.target.checked ? 1 : 0 })}
                    style={{ accentColor: '#14b8a6' }}
                  />
                  منشورة (متاحة عبر رابط المشاركة)
                </label>
              </div>

              <div style={{ marginTop: '1rem' }}>
                <FormFieldsEditor
                  fields={draft.fields}
                  onChange={(fields) => setDraft({ ...draft, fields })}
                />
              </div>

              <div style={{ display: 'flex', gap: '.5rem', marginTop: '.9rem', flexWrap: 'wrap' }}>
                <button style={{ ...btn('primary'), padding: '.6rem 1.6rem', opacity: canWrite ? 1 : 0.6 }} disabled={saving || !canWrite} onClick={() => save()}>
                  {saving ? '⏳ جارٍ الحفظ...' : '💾 حفظ الاستمارة'}
                </button>
                <button style={btn()} disabled={!canWrite} onClick={() => save().then((form) => { if (form) openSubs(form); })}>
                  📥 حفظ وعرض المشاركات
                </button>
                <button style={btn()} onClick={copyShare}>🔗 نسخ رابط التعبئة</button>
                <button style={btn('danger')} onClick={() => newForm()}>🧹 تفريغ المسودة</button>
              </div>
            </section>

            <section style={card}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: '.7rem' }}>
                <h2 style={{ margin: 0, fontSize: '1.02rem', color: 'var(--heading,#fff)' }}>📋 الاستمارات المحفوظة (سيرفر الاستوديو)</h2>
                <button style={btn()} onClick={refresh}>{formsLoading ? '⏳ تحديث...' : '🔄 تحديث'}</button>
              </div>

              {formsLoading ? (
                <p style={{ margin: 0, color: 'var(--text-muted,#7fb8b1)', fontSize: '.84rem' }}>جارٍ تحميل الاستمارات...</p>
              ) : forms.length === 0 ? (
                <p style={{ margin: 0, color: 'var(--text-muted,#7fb8b1)', fontSize: '.84rem' }}>
                  لا توجد استمارات محفوظة بعد — ابدأ بوصف في الأعلى ثم اضغط «ولّد الاستمارة الآن»، أو اختر قالباً جاهزاً.
                </p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '.55rem' }}>
                  {forms.map((form) => (
                    <div key={String(form.id)} style={{
                      display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                      gap: '.6rem', flexWrap: 'wrap', background: 'rgba(255,255,255,0.035)',
                      border: '1px solid rgba(20,184,166,0.18)', borderRadius: '.65rem', padding: '.6rem .7rem',
                    }}>
                      <div style={{ minWidth: 200, flex: 1 }}>
                        <div style={{ fontSize: '.9rem', fontWeight: 800, color: 'var(--heading,#fff)' }}>{form.title}</div>
                        <div style={{ display: 'flex', gap: '.3rem', flexWrap: 'wrap', marginTop: '.25rem', fontSize: '.68rem' }}>
                          <span style={{ background: 'rgba(20,184,166,.14)', color: '#5eead4', borderRadius: 999, padding: '.1rem .5rem' }}>🔗 {form.slug}</span>
                          <span style={{ background: 'rgba(59,130,246,.14)', color: '#93c5fd', borderRadius: 999, padding: '.1rem .5rem' }}>🧩 {form.fields.length} حقل</span>
                          <span style={{ background: 'rgba(16,185,129,.14)', color: '#86efac', borderRadius: 999, padding: '.1rem .5rem' }}>📥 {form.submissions_count ?? 0}</span>
                          <span style={{ background: form.is_published ? 'rgba(16,185,129,.14)' : 'rgba(239,68,68,.12)', color: form.is_published ? '#86efac' : '#fca5a5', borderRadius: 999, padding: '.1rem .5rem' }}>
                            {form.is_published ? 'منشورة' : 'مخفية'}
                          </span>
                        </div>
                      </div>
                      <div style={{ display: 'flex', gap: '.3rem', flexWrap: 'wrap' }}>
                        <button style={btn()} onClick={() => loadForm(form)}>✏️ تعديل</button>
                        <button style={btn()} onClick={() => { loadForm(form); openSubs(form); }}>📥 المشاركات</button>
                        <button style={btn('danger')} onClick={() => removeForm(form)}>🗑️</button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {showSubs && (
              <section style={card}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: '.6rem' }}>
                  <div>
                    <h2 style={{ margin: 0, fontSize: '1rem', color: 'var(--heading,#fff)' }}>📥 المشاركات — {draft.title}</h2>
                    <p style={{ margin: '.15rem 0 0', fontSize: '.72rem', color: 'var(--text-muted,#7fb8b1)' }}>{subs.length} مشاركة</p>
                  </div>
                  <div style={{ display: 'flex', gap: '.3rem', flexWrap: 'wrap' }}>
                    <button style={btn()} onClick={() => openSubs(draft)} disabled={subsLoading}>🔄 تحديث</button>
                    <button style={btn()} onClick={exportCsv} disabled={!subs.length}>⬇️ CSV</button>
                    <button style={btn()} onClick={() => setShowSubs(false)}>إغلاق</button>
                  </div>
                </div>

                {subsLoading ? (
                  <p style={{ margin: 0, color: 'var(--text-muted,#7fb8b1)', fontSize: '.84rem' }}>جارٍ تحميل المشاركات...</p>
                ) : subs.length === 0 ? (
                  <p style={{ margin: 0, color: 'var(--text-muted,#7fb8b1)', fontSize: '.84rem' }}>
                    لا مشاركات بعد — شارك رابط التعبئة أو أرسل نموذجاً من المعاينة.
                  </p>
                ) : (
                  <div style={{ overflowX: 'auto', maxHeight: 430 }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '.76rem' }}>
                      <thead>
                        <tr>
                          {draft.fields.map((field) => (
                            <th key={field.key} style={{ textAlign: 'right', padding: '.45rem', color: '#5eead4', borderBottom: '1px solid rgba(255,255,255,0.12)', whiteSpace: 'nowrap' }}>
                              {field.label}
                            </th>
                          ))}
                          <th style={{ textAlign: 'right', padding: '.45rem', color: '#5eead4', borderBottom: '1px solid rgba(255,255,255,0.12)', whiteSpace: 'nowrap' }}>التاريخ</th>
                          <th style={{ borderBottom: '1px solid rgba(255,255,255,0.12)' }} />
                        </tr>
                      </thead>
                      <tbody>
                        {subs.map((submission) => (
                          <tr key={submission.id}>
                            {draft.fields.map((field) => {
                              const value = submission.data?.[field.key];
                              return (
                                <td key={field.key} style={{ padding: '.45rem', color: 'var(--text,#e2e8f0)', borderBottom: '1px solid rgba(255,255,255,0.06)', maxWidth: 220 }}>
                                  {field.type === 'checkbox'
                                    ? (value ? '✅ نعم' : '—')
                                    : field.type === 'file' && typeof value === 'string' && value.startsWith('data:image')
                                      ? <a href={value} target="_blank" rel="noopener noreferrer" style={{ color: '#5eead4' }}>عرض الملف ↗</a>
                                      : (value || '—')}
                                </td>
                              );
                            })}
                            <td style={{ padding: '.45rem', color: 'var(--text-muted,#7fb8b1)', borderBottom: '1px solid rgba(255,255,255,0.06)', whiteSpace: 'nowrap' }}>
                              {new Date(submission.created_at).toLocaleString('ar-EG')}
                            </td>
                            <td style={{ padding: '.45rem', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                              <button style={{ ...btn('danger'), padding: '.2rem .45rem' }} onClick={() => removeSubmission(submission.id)}>🗑️</button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            )}
          </div>

          <aside className="fs-aside" style={{ display: 'flex', flexDirection: 'column', gap: '.75rem' }}>
            <FormPreview
              form={draft}
              values={values}
              onChange={setValues}
              onSubmit={handlePreviewSubmit}
              submitting={submitting}
              error={error}
              successMessage={successMsg}
              onReset={() => { setValues({}); setSuccessMsg(null); }}
            />
            <div style={{ ...card, padding: '.85rem' }}>
              <div style={{ fontSize: '.74rem', color: 'var(--text-muted,#7fb8b1)', marginBottom: '.35rem', fontWeight: 700 }}>🔗 رابط التعبئة (بعد الحفظ)</div>
              <code className="fs-code" style={{ fontSize: '.7rem', wordBreak: 'break-all', width: '100%' }}>
                {origin && draft.slug ? shareUrl(draft.slug) : '— احفظ الاستمارة أولاً ثم انسخ الرابط —'}
              </code>
              <div style={{ display: 'flex', gap: '.3rem', marginTop: '.55rem', flexWrap: 'wrap' }}>
                <button style={btn()} onClick={copyShare}>📋 نسخ الرابط</button>
                {draft.slug && origin && (
                  <a
                    href={shareUrl(draft.slug)}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ ...btn(), textDecoration: 'none', display: 'inline-block' }}
                  >
                    ↗ فتح الاستمارة
                  </a>
                )}
              </div>
              <p style={{ margin: '.6rem 0 0', fontSize: '.68rem', lineHeight: 1.8, color: 'var(--text-muted,#7fb8b1)' }}>
                التعبئة تُحفظ في قاعدة بيانات السيرفر المحلي، وتظهر في قسم «المشاركات» مباشرة.
              </p>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}

// ══════════════════════════ صفحة التعبئة العامة ══════════════════════════
function PublicFill({ slug }: { slug: string }) {
  const [form, setForm] = useState<StudioForm | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [values, setValues] = useState<Record<string, any>>({});
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    getPublicForm(slug)
      .then((result) => {
        if (!alive) return;
        setForm(result.data);
        setError('');
      })
      .catch((err) => {
        if (alive) setError(err?.message || 'تعذّر تحميل الاستمارة');
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => { alive = false; };
  }, [slug]);

  const submit = async (vals: Record<string, any>) => {
    setSubmitting(true);
    setError('');
    try {
      const result = await submitPublicForm(slug, vals);
      setSuccess(result.data?.message || form?.success_message || '✅ تم إرسال الاستمارة');
      setValues({});
    } catch (err: any) {
      setError(err?.message || 'فشل إرسال الاستمارة');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div dir="rtl" style={{
      minHeight: '100vh',
      background: 'radial-gradient(ellipse at 50% -10%, rgba(20,184,166,.2), transparent 55%), var(--bg-dark,#052e33)',
      padding: '2rem 1rem 4rem',
      fontFamily: "'Cairo','Tajawal',system-ui,sans-serif",
      color: 'var(--text,#e8eefc)',
    }}>
      <div style={{ maxWidth: 760, margin: '0 auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', gap: 8, flexWrap: 'wrap' }}>
          <div>
            <div style={{ fontSize: '.7rem', letterSpacing: 2, color: 'var(--text-muted,#7fb8b1)', fontWeight: 800 }}>AI FORM STUDIO</div>
            <div style={{ fontSize: '.8rem', color: 'var(--text-muted,#7fb8b1)' }}>استمارة مباشرة — تُحفظ تلقائياً في السيرفر</div>
          </div>
          <a href="/form-studio/" style={{ ...btn(), textDecoration: 'none', display: 'inline-block' }}>← العودة للاستوديو</a>
        </div>

        {loading ? (
          <div style={{ ...card, textAlign: 'center', padding: '3rem', color: 'var(--text-muted,#7fb8b1)' }}>
            <div style={{ width: 38, height: 38, border: '3px solid var(--primary,#14b8a6)', borderTopColor: 'transparent', borderRadius: '50%', margin: '0 auto 1rem', animation: 'pfspin .8s linear infinite' }} />
            جارٍ تحميل الاستمارة...
            <style>{`@keyframes pfspin{to{transform:rotate(360deg)}}`}</style>
          </div>
        ) : !form ? (
          <div style={{ ...card, textAlign: 'center', padding: '2.5rem' }}>
            <div style={{ fontSize: '2.4rem', marginBottom: '.5rem' }}>🔗</div>
            <h2 style={{ margin: '0 0 .5rem', fontSize: '1.15rem', color: 'var(--heading,#fff)' }}>الاستمارة غير متاحة</h2>
            <p style={{ margin: 0, fontSize: '.86rem', color: 'var(--text-muted,#7fb8b1)', lineHeight: 1.9 }}>{error || 'تأكد من صحة الرابط أو أن الاستمارة منشورة.'}</p>
          </div>
        ) : (
          <FormPreview
            form={form}
            values={values}
            onChange={setValues}
            onSubmit={submit}
            submitting={submitting}
            error={error}
            successMessage={success}
            onReset={() => { setValues({}); setSuccess(null); }}
            badge="📄 استمارة"
          />
        )}

        <p style={{ textAlign: 'center', color: 'var(--text-muted,#7fb8b1)', fontSize: '.72rem', marginTop: '1rem' }}>
          © {new Date().getFullYear()} — بياناتك محفوظة وتُستخدم لأغراض التسجيل فقط.
        </p>
      </div>
    </div>
  );
}


