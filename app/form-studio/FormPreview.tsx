'use client';
// app/form-studio/FormPreview.tsx — معاينة حية / تعبئة عامة للاستمارة
import { useState } from 'react';
import type { StudioForm } from '../../lib/formTemplates';

export interface FormPreviewProps {
  form: StudioForm;
  values: Record<string, any>;
  onChange: (values: Record<string, any>) => void;
  onSubmit?: (values: Record<string, any>) => void | Promise<void>;
  submitting?: boolean;
  error?: string;
  successMessage?: string | null;
  onReset?: () => void;
  title?: string;
  badge?: string;
}

const labelStyle: React.CSSProperties = {
  display: 'block', fontSize: '0.82rem', fontWeight: 700,
  color: 'var(--text-muted, #9fb0c9)', marginBottom: '0.35rem',
};

const inputStyle: React.CSSProperties = {
  width: '100%', background: 'rgba(255,255,255,0.06)',
  border: '1px solid rgba(148,163,184,0.28)', borderRadius: '0.6rem',
  padding: '0.68rem 0.85rem', color: 'var(--text, #e8eefc)',
  fontSize: '0.92rem', outline: 'none', fontFamily: 'inherit', colorScheme: 'dark',
};

export default function FormPreview({
  form, values, onChange, onSubmit, submitting, error, successMessage, onReset,
  title, badge = '👁️ معاينة حية',
}: FormPreviewProps) {
  const [localError, setLocalError] = useState('');
  const accent = 'var(--primary, #14b8a6)';
  const fields = form?.fields || [];
  const message = error || localError;

  const set = (key: string, value: any) => onChange({ ...values, [key]: value });

  const validate = () => {
    const missing: string[] = [];
    for (const field of fields) {
      if (!field.required) continue;
      const value = values[field.key];
      if (field.type === 'checkbox') {
        if (!value) missing.push(field.label);
      } else if (!String(value ?? '').trim()) {
        missing.push(field.label);
      }
    }
    return missing;
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const missing = validate();
    if (missing.length) {
      setLocalError(`يرجى تعبئة الحقول المطلوبة: ${missing.join('، ')}`);
      return;
    }
    setLocalError('');
    if (onSubmit) await onSubmit(values);
  };

  const readFile = (fieldKey: string, file: File) => {
    if (file.size > 2 * 1024 * 1024) {
      setLocalError('حجم الملف كبير — الحد الأقصى 2MB');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => set(fieldKey, String(reader.result || ''));
    reader.readAsDataURL(file);
  };

  return (
    <div dir="rtl" style={{
      background: 'var(--bg-card, #0b4248)', border: `1px solid ${accent}33`,
      borderRadius: '1rem', padding: '1.4rem',
      boxShadow: '0 18px 44px rgba(0,0,0,0.28)',
      fontFamily: "'Cairo','Tajawal',system-ui,sans-serif",
    }}>
      <style>{`
        .fs-grid{display:grid;grid-template-columns:1fr 1fr;gap:.85rem}
        @media(max-width:720px){.fs-grid{grid-template-columns:1fr}}
        .fs-input::placeholder{color:rgba(148,163,184,.65)}
        .fs-input:focus{border-color:var(--primary,#14b8a6) !important;box-shadow:0 0 0 3px rgba(20,184,166,.14)}
        .fs-file:hover{border-color:var(--primary,#14b8a6) !important}
      `}</style>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, marginBottom: '0.9rem', flexWrap: 'wrap' }}>
        <span style={{ fontSize: '0.72rem', fontWeight: 800, color: '#04211d', background: accent, borderRadius: 999, padding: '0.22rem 0.7rem' }}>
          {badge}
        </span>
        <span style={{ fontSize: '0.72rem', color: 'var(--text-muted, #7fb8b1)' }}>
          {fields.length} حقل · {fields.filter((f) => f.required).length} إلزامي
        </span>
      </div>

      <h2 style={{ margin: '0 0 0.45rem', fontSize: '1.3rem', fontWeight: 900, color: 'var(--heading, #fff)', lineHeight: 1.4 }}>
        {title || form.title || 'استمارة بدون عنوان'}
      </h2>
      {form.description ? (
        <p style={{ margin: '0 0 1rem', fontSize: '0.86rem', lineHeight: 1.9, color: 'var(--text-muted, #7fb8b1)' }}>
          {form.description}
        </p>
      ) : null}
      {successMessage ? (
        <div style={{ textAlign: 'center', padding: '1.5rem 0.5rem' }}>
          <div style={{ fontSize: '2.6rem', marginBottom: '0.4rem' }}>✅</div>
          <p style={{ margin: '0 0 1rem', color: 'var(--text, #e8eefc)', fontWeight: 700, lineHeight: 1.9 }}>{successMessage}</p>
          {onReset && (
            <button
              type="button"
              onClick={() => { onReset(); setLocalError(''); }}
              style={{ background: accent, color: '#04211d', border: 'none', borderRadius: '0.6rem', padding: '0.6rem 1.5rem', fontWeight: 800, cursor: 'pointer', fontFamily: 'inherit' }}
            >
              إرسال استمارة أخرى
            </button>
          )}
        </div>
      ) : (
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
          {fields.length === 0 ? (
            <p style={{ color: 'var(--text-muted, #7fb8b1)', textAlign: 'center', padding: '1.5rem' }}>
              لا توجد حقول بعد — أضف حقلاً أو ولّد الاستمارة بالذكاء الاصطناعي.
            </p>
          ) : (
            <div className="fs-grid">
              {fields.map((field) => {
                const required = !!field.required;
                const value = values[field.key];
                const gridColumn = field.width === 'half' ? 'auto' : '1 / -1';

                if (field.type === 'checkbox') {
                  return (
                    <label key={field.key} style={{ gridColumn, display: 'flex', alignItems: 'center', gap: '0.55rem', cursor: 'pointer', color: 'var(--text, #e8eefc)', fontSize: '0.86rem', paddingTop: '0.3rem' }}>
                      <input
                        type="checkbox"
                        checked={!!value}
                        onChange={(e) => set(field.key, e.target.checked)}
                        style={{ width: 17, height: 17, accentColor: '#14b8a6' }}
                      />
                      <span>{field.label}{required ? ' *' : ''}</span>
                    </label>
                  );
                }

                if (field.type === 'file') {
                  return (
                    <div key={field.key} style={{ gridColumn }}>
                      <label style={labelStyle}>{field.label}{required ? ' *' : ''}</label>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                        <label className="fs-file" style={{ ...inputStyle, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 8, cursor: 'pointer', border: '1px dashed rgba(148,163,184,0.42)', width: 'auto', minWidth: 190 }}>
                          {value ? '🔄 تغيير الملف' : '📤 رفع ملف / صورة'}
                          <input
                            type="file"
                            accept="image/*,.pdf"
                            style={{ display: 'none' }}
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) readFile(field.key, file);
                              e.target.value = '';
                            }}
                          />
                        </label>
                        {typeof value === 'string' && value.startsWith('data:image') && (
                          <img src={value} alt="preview" style={{ width: 54, height: 54, objectFit: 'contain', borderRadius: 8, background: '#fff', border: '1px solid rgba(148,163,184,.3)' }} />
                        )}
                        {typeof value === 'string' && value && !value.startsWith('data:image') && (
                          <span style={{ fontSize: '0.76rem', color: '#86efac' }}>✅ تم رفع الملف</span>
                        )}
                      </div>
                      {field.placeholder && <span style={{ display: 'block', fontSize: '0.7rem', color: 'var(--text-muted, #7fb8b1)', marginTop: 4 }}>{field.placeholder}</span>}
                    </div>
                  );
                }

                const ltr = ['email', 'tel', 'number', 'url', 'date'].includes(String(field.type));
                const commonProps = {
                  className: 'fs-input',
                  style: inputStyle,
                  required,
                  placeholder: field.placeholder || '',
                  value: value ?? '',
                  onChange: (e: any) => set(field.key, e.target.value),
                  dir: ltr ? ('ltr' as const) : ('rtl' as const),
                };

                return (
                  <div key={field.key} style={{ gridColumn }}>
                    <label style={labelStyle}>{field.label}{required ? ' *' : ''}</label>
                    {field.type === 'textarea' ? (
                      <textarea {...commonProps} style={{ ...inputStyle, minHeight: 92 }} rows={3} />
                    ) : field.type === 'select' ? (
                      <select {...commonProps} style={{ ...inputStyle, cursor: 'pointer' }}>
                        <option value="">اختر...</option>
                        {(field.options || []).map((option) => (
                          <option key={option} value={option}>{option}</option>
                        ))}
                      </select>
                    ) : (
                      <input
                        {...commonProps}
                        type={['email', 'tel', 'number', 'date', 'url'].includes(String(field.type)) ? String(field.type) : 'text'}
                      />
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {message && (
            <div style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.4)', borderRadius: '0.5rem', padding: '0.65rem 0.85rem', color: '#fca5a5', fontSize: '0.82rem' }}>
              ❌ {message}
            </div>
          )}

          <button
            type="submit"
            disabled={!!submitting || fields.length === 0}
            style={{
              background: `linear-gradient(135deg, ${accent}, var(--primary-dark, #0f766e))`,
              color: '#04211d', border: 'none', borderRadius: '0.65rem',
              padding: '0.8rem 1.4rem', fontSize: '0.98rem', fontWeight: 900,
              fontFamily: 'inherit', cursor: submitting ? 'wait' : 'pointer',
              opacity: submitting || fields.length === 0 ? 0.7 : 1,
            }}
          >
            {submitting ? '⏳ جارٍ الإرسال...' : (form.submit_label || 'إرسال')}
          </button>
        </form>
      )}
    </div>
  );
}
