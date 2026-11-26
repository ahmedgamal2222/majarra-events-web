'use client';
// app/components/admin/AdminAiFormGenerator.tsx
// لوحة توليد استمارة كاملة من وصف نصي عبر OpenRouter (DeepSeek Flash 4.1)
import { useState } from 'react';
import { AI_FORM_PRESETS, type StudioForm } from '../../../lib/formTemplates';
import { generateFormWithAI, getStudioBase, type GenerateFormInput, type GenerateFormResult } from '../../../lib/formStudioApi';
import { apiFetch, getAuthHeaders } from '../../../lib/api';

/** توليد عبر Worker الحقيقي (event-api) باستخدام جلسة الأدمن — الوضع الإنتاجي */
async function generateViaWorker(token: string, input: GenerateFormInput): Promise<GenerateFormResult> {
  const payload: any = await apiFetch('/api/ai/generate-form', {
    method: 'POST',
    body: JSON.stringify(input),
    headers: getAuthHeaders(token),
  });
  if (!payload?.data?.form) throw new Error(payload?.error || 'لم يتم استلام استمارة صالحة');
  return payload.data as GenerateFormResult;
}

const S = {
  inp: {
    background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(108,99,255,0.35)',
    borderRadius: '0.5rem', padding: '0.55rem 0.85rem', color: 'white',
    outline: 'none', width: '100%', fontSize: '0.88rem', colorScheme: 'dark',
  } as React.CSSProperties,
  label: {
    fontSize: '0.74rem', color: '#94a3b8', marginBottom: '0.25rem',
    display: 'block', fontWeight: 600,
  } as React.CSSProperties,
  chip: {
    background: 'rgba(108,99,255,0.16)', color: '#c7d2fe',
    border: '1px solid rgba(108,99,255,0.4)', borderRadius: 999,
    padding: '0.25rem 0.65rem', cursor: 'pointer', fontSize: '0.75rem',
    fontWeight: 600, fontFamily: 'inherit',
  } as React.CSSProperties,
};

export default function AdminAiFormGenerator({
  onGenerated, contextLabel = 'استمارة', token,
}: {
  onGenerated: (form: StudioForm) => void;
  contextLabel?: string;
  token?: string;
}) {
  const [prompt, setPrompt] = useState('');
  const [template, setTemplate] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState('');

  const generate = async () => {
    if (prompt.trim().length < 10) {
      setError('اكتب وصفاً للاستمارة (10 أحرف على الأقل)');
      return;
    }
    setBusy(true);
    setError('');
    setDone('');
    try {
      const input = {
        description: prompt.trim(),
        template: template || undefined,
        fieldCount: 12,
        model: 'deepseek/deepseek-v4.1-flash-1017',
      };
      const result = token
        ? await generateViaWorker(token, input)
        : await generateFormWithAI(input);
      onGenerated(result.form);
      setDone(`✅ تم توليد ${result.form.fields.length} حقلاً عبر ${result.model.replace('deepseek/', '')}`);
    } catch (err: any) {
      setError(err?.message || 'فشل التوليد');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div style={{
      background: 'linear-gradient(135deg, rgba(108,99,255,0.12), rgba(20,184,166,0.08))',
      border: '1px dashed rgba(108,99,255,0.5)', borderRadius: '0.75rem',
      padding: '0.9rem', marginBottom: '1rem',
    }} id="admin-ai-form">
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap', alignItems: 'center', marginBottom: '0.5rem' }}>
        <strong style={{ color: '#e0e7ff', fontSize: '0.92rem' }}>✨ توليد {contextLabel} بالذكاء الاصطناعي</strong>
        <span style={{ fontSize: '0.7rem', color: '#94a3b8' }}>DeepSeek Flash 4.1 · عبر سيرفر آمن</span>
      </div>

      <textarea
        style={{ ...S.inp, minHeight: 78, lineHeight: 1.8, resize: 'vertical' }}
        value={prompt}
        onChange={(event) => setPrompt(event.target.value)}
        placeholder="اكتب وصف الاستمارة… مثال: استمارة تسجيل ومطابقة للمواهب مع الشركات، تشمل الاسم والهاتف والبريد والتخصص وسنوات الخبرة ونوع الفرصة ورابط الأعمال وموافقة على مشاركة البيانات."
      />

      <div style={{ display: 'flex', gap: '0.3rem', flexWrap: 'wrap', marginTop: '0.45rem' }}>
        {AI_FORM_PRESETS.map((preset) => (
          <button key={preset.key} type="button" style={S.chip} onClick={() => { setPrompt(preset.prompt); setTemplate(preset.key); }}>
            {preset.icon} {preset.label}
          </button>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(160px,220px) auto', gap: '0.6rem', alignItems: 'end', marginTop: '0.6rem' }}>
        <div>
          <label style={S.label}>نوع الاستمارة</label>
          <select style={S.inp} value={template} onChange={(event) => setTemplate(event.target.value)}>
            <option value="">تلقائي (حسب الوصف)</option>
            {AI_FORM_PRESETS.map((preset) => (
              <option key={preset.key} value={preset.key}>{preset.label}</option>
            ))}
          </select>
        </div>
        <button
          type="button"
          onClick={generate}
          disabled={busy}
          style={{
            background: 'linear-gradient(135deg,#6C63FF,#14b8a6)', color: 'white',
            border: 'none', borderRadius: '0.5rem', padding: '0.6rem 1.4rem',
            fontSize: '0.85rem', fontWeight: 800, cursor: busy ? 'wait' : 'pointer',
            opacity: busy ? 0.7 : 1, fontFamily: 'inherit',
          }}
        >
          {busy ? '⏳ جارٍ التوليد...' : '✨ ولّد الاستمارة'}
        </button>
      </div>

      {done && <p style={{ margin: '0.5rem 0 0', fontSize: '0.76rem', color: '#86efac' }}>{done}</p>}
      {error && (
        <div style={{ marginTop: '0.5rem', fontSize: '0.76rem', color: '#fca5a5', lineHeight: 1.8 }}>
          ❌ {error}
          <div style={{ color: '#94a3b8', marginTop: 2 }}>
            تأكد من تشغيل السيرفر: <code dir="ltr" style={{ color: '#a5b4fc' }}>npm run studio</code> — العنوان الحالي: <code dir="ltr" style={{ color: '#a5b4fc' }}>{getStudioBase()}</code>
          </div>
        </div>
      )}
    </div>
  );
}
