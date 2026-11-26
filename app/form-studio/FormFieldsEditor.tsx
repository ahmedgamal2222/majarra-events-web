'use client';
// app/form-studio/FormFieldsEditor.tsx — محرر حقول الاستمارة (إضافة/تعديل/ترتيب)
import type { StudioField } from '../../lib/formTemplates';
import { FIELD_TYPE_OPTIONS } from '../../lib/formTemplates';

const inputStyle: React.CSSProperties = {
  width: '100%', background: 'rgba(255,255,255,0.06)',
  border: '1px solid rgba(20,184,166,0.28)', borderRadius: '0.45rem',
  padding: '0.42rem 0.6rem', color: 'var(--text, #e8eefc)',
  fontSize: '0.82rem', outline: 'none', fontFamily: 'inherit', colorScheme: 'dark',
};

const labelStyle: React.CSSProperties = {
  display: 'block', fontSize: '0.68rem', fontWeight: 700,
  color: 'var(--text-muted, #7fb8b1)', marginBottom: '0.22rem',
};

const iconBtn: React.CSSProperties = {
  background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(20,184,166,0.28)',
  color: 'var(--text, #e8eefc)', borderRadius: '0.35rem',
  padding: '0.24rem 0.45rem', cursor: 'pointer', fontSize: '0.74rem', fontFamily: 'inherit',
};

export default function FormFieldsEditor({
  fields, onChange,
}: { fields: StudioField[]; onChange: (fields: StudioField[]) => void }) {
  const update = (index: number, patch: Partial<StudioField>) => {
    onChange(fields.map((field, i) => (i === index ? { ...field, ...patch } : field)));
  };

  const move = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= fields.length) return;
    const next = [...fields];
    const temp = next[index];
    next[index] = next[target];
    next[target] = temp;
    onChange(next);
  };

  const add = () => {
    const stamp = Date.now().toString(36);
    onChange([
      ...fields,
      {
        key: `field_${stamp}`, label: 'حقل جديد', type: 'text',
        required: false, placeholder: '', options: [], width: 'full',
      },
    ]);
  };

  const duplicate = (index: number) => {
    const source = fields[index];
    const next = [...fields];
    next.splice(index + 1, 0, {
      ...source, key: `${source.key}_copy`,
      label: `${source.label} (نسخة)`, options: [...(source.options || [])],
    });
    onChange(next);
  };

  const remove = (index: number) => onChange(fields.filter((_, i) => i !== index));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
        <strong style={{ fontSize: '0.92rem', color: 'var(--heading, #fff)' }}>
          🧩 الحقول ({fields.length})
        </strong>
        <button type="button" onClick={add} style={{ ...iconBtn, background: 'rgba(20,184,166,0.18)', borderColor: 'rgba(20,184,166,0.45)' }}>
          ➕ إضافة حقل
        </button>
      </div>

      {fields.length === 0 && (
        <p style={{ margin: 0, color: 'var(--text-muted, #7fb8b1)', fontSize: '0.82rem' }}>
          لا حقول — أضف حقلاً أو استخدم التوليد الذكي.
        </p>
      )}

      {fields.map((field, index) => (
        <div key={`${field.key}-${index}`} style={{ background: 'rgba(255,255,255,0.035)', border: '1px solid rgba(20,184,166,0.18)', borderRadius: '0.6rem', padding: '0.6rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6, marginBottom: '0.4rem' }}>
            <span style={{ fontSize: '0.7rem', color: 'var(--text-muted, #7fb8b1)', fontWeight: 700 }}>#{index + 1}</span>
            <div style={{ display: 'flex', gap: '0.25rem' }}>
              <button type="button" style={iconBtn} onClick={() => move(index, -1)} title="أعلى">↑</button>
              <button type="button" style={iconBtn} onClick={() => move(index, 1)} title="أسفل">↓</button>
              <button type="button" style={iconBtn} onClick={() => duplicate(index)} title="نسخ الحقل">📄</button>
              <button type="button" onClick={() => remove(index)} style={{ ...iconBtn, color: '#fca5a5', borderColor: 'rgba(239,68,68,0.35)', background: 'rgba(239,68,68,0.1)' }} title="حذف">🗑️</button>
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(130px,1fr))', gap: '0.45rem' }}>
            <div>
              <label style={labelStyle}>التسمية</label>
              <input style={inputStyle} value={field.label} onChange={(e) => update(index, { label: e.target.value })} />
            </div>
            <div>
              <label style={labelStyle}>المفتاح (key)</label>
              <input
                style={{ ...inputStyle, direction: 'ltr' }}
                value={field.key}
                onChange={(e) => update(index, { key: e.target.value.replace(/[^\w-]/g, '_') })}
              />
            </div>
            <div>
              <label style={labelStyle}>النوع</label>
              <select style={inputStyle} value={String(field.type)} onChange={(e) => update(index, { type: e.target.value })}>
                {FIELD_TYPE_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>{option.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label style={labelStyle}>العرض</label>
              <select style={inputStyle} value={field.width || 'full'} onChange={(e) => update(index, { width: e.target.value as 'full' | 'half' })}>
                <option value="full">سطر كامل</option>
                <option value="half">نصف سطر</option>
              </select>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(150px,1fr))', gap: '0.45rem', marginTop: '0.45rem', alignItems: 'end' }}>
            <div>
              <label style={labelStyle}>نص إرشادي</label>
              <input style={inputStyle} value={field.placeholder || ''} onChange={(e) => update(index, { placeholder: e.target.value })} />
            </div>
            {field.type === 'select' && (
              <div>
                <label style={labelStyle}>الخيارات (مفصولة بفاصلة)</label>
                <input
                  style={inputStyle}
                  value={(field.options || []).join(', ')}
                  onChange={(e) => update(index, { options: e.target.value.split(',').map((o) => o.trim()).filter(Boolean) })}
                />
              </div>
            )}
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.76rem', color: 'var(--text-muted, #9fb0c9)', cursor: 'pointer', paddingBottom: '0.3rem' }}>
              <input
                type="checkbox"
                checked={!!field.required}
                onChange={(e) => update(index, { required: e.target.checked })}
                style={{ accentColor: '#14b8a6' }}
              />
              حقل إلزامي
            </label>
          </div>
        </div>
      ))}
    </div>
  );
}
