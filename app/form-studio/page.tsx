'use client';
// app/form-studio/page.tsx — صفحة استوديو الاستمارات (توليد بالوصف + تعديل + معاينة)
import { Suspense } from 'react';
import FormStudioClient from './FormStudioClient';

export default function FormStudioPage() {
  return (
    <Suspense fallback={
      <div dir="rtl" style={{
        minHeight: '100vh', background: 'var(--bg-dark, #052e33)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        color: 'var(--text-muted, #7fb8b1)',
        fontFamily: "'Cairo','Tajawal',system-ui,sans-serif",
      }}>
        <style>{`@keyframes fsload{to{transform:rotate(360deg)}}`}</style>
        <div style={{ textAlign: 'center' }}>
          <div style={{ width: 42, height: 42, border: '3px solid var(--primary, #14b8a6)', borderTopColor: 'transparent', borderRadius: '50%', margin: '0 auto 1rem', animation: 'fsload .8s linear infinite' }} />
          جارٍ تجهيز استوديو الاستمارات...
        </div>
      </div>
    }>
      <FormStudioClient />
    </Suspense>
  );
}
