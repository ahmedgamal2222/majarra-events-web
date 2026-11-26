// lib/formStudioApi.ts
// عميل استوديو الاستمارات — يعمل مع Worker (D1) أو السيرفر المحلي بنفس العقد.
// لا يحتوي أي مفتاح API؛ مفتاح OpenRouter يبقى في الخادم فقط.
import type { StudioForm, StudioSubmission } from './formTemplates';

export const WORKER_BASE = 'https://majarra-api.info1703.workers.dev';
export const LOCAL_BASE = 'http://localhost:8788';

const ENV_BASE = (process.env.NEXT_PUBLIC_FORM_API_URL || process.env.NEXT_PUBLIC_API_URL || '').trim().replace(/\/+$/, '');
const STATIC_TOKEN = (process.env.NEXT_PUBLIC_FORM_STUDIO_TOKEN || '').trim();

const isLocalUrl = (url: string) => /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(url);

/** العنوان الافتراضي (للعرض الأولي قبل القراءة من localStorage) */
export const DEFAULT_STUDIO_BASE = ENV_BASE && !isLocalUrl(ENV_BASE) ? ENV_BASE : LOCAL_BASE;

export function getStudioBase(): string {
  if (typeof window !== 'undefined') {
    const host = window.location.hostname;
    const onLocalhost = host === 'localhost' || host === '127.0.0.1';

    let saved = '';
    try {
      saved = (window.localStorage.getItem('form_studio_api_base') || '').trim().replace(/\/+$/, '');
    } catch {
      /* التخزين غير متاح */
    }

    // تنظيف أي عنوان قديم/خاطئ محفوظ في المتصفح (مثل event-api أو localhost على الإنتاج)
    const savedIsStale =
      !!saved && (
        /event-api\.info1703\.workers\.dev/i.test(saved) ||
        (!onLocalhost && isLocalUrl(saved))
      );
    if (savedIsStale) {
      try { window.localStorage.removeItem('form_studio_api_base'); } catch { /* تجاهل */ }
      saved = '';
    }

    if (saved) return saved;
    if (onLocalhost) return ENV_BASE || LOCAL_BASE;
    if (ENV_BASE && !isLocalUrl(ENV_BASE)) return ENV_BASE;
    return WORKER_BASE;
  }

  const fallback = ENV_BASE || LOCAL_BASE;
  return isLocalUrl(fallback) || !ENV_BASE ? LOCAL_BASE : ENV_BASE;
}

export function setStudioBase(url: string) {
  if (typeof window === 'undefined') return;
  try {
    const clean = String(url || '').trim().replace(/\/+$/, '');
    if (clean) window.localStorage.setItem('form_studio_api_base', clean);
    else window.localStorage.removeItem('form_studio_api_base');
  } catch {
    /* تجاهل */
  }
}

// ── المصادقة (جلسة الأدمن نفسها) ────────────────────────────────────────────
export function getStudioToken(): string {
  if (STATIC_TOKEN) return STATIC_TOKEN;
  if (typeof window === 'undefined') return '';
  try {
    return window.localStorage.getItem('admin_token') || '';
  } catch {
    return '';
  }
}

export function getStudioUser(): { name?: string; email?: string; role?: string } | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem('admin_user');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function clearStudioAuth() {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem('admin_token');
    window.localStorage.removeItem('admin_user');
  } catch {
    /* تجاهل */
  }
}

/**
 * نبني الرابط مباشرة إلى الـ API (CORS مفعّل على الـ Worker).
 * لا نستخدم /api-proxy لأن المشروع لا يحتوي Pages Function لهذا المسار،
 * وكان ذلك سبب خطأ «رد غير صالح من السيرفر (404)» في استوديو الاستمارات.
 */
function buildUrl(base: string, path: string): string {
  return `${String(base || '').replace(/\/+$/, '')}${path}`;
}

export class StudioApiError extends Error {
  status: number;
  constructor(message: string, status = 0) {
    super(message);
    this.name = 'StudioApiError';
    this.status = status;
  }
}

export interface GenerateFormInput {
  description: string;
  template?: string;
  fieldCount?: number;
  language?: string;
  model?: string;
}

export interface GenerateFormResult {
  form: StudioForm;
  model: string;
  usage?: { prompt_tokens?: number; completion_tokens?: number; total_tokens?: number } | null;
}

export interface SubmissionsResult {
  form: StudioForm;
  submissions: StudioSubmission[];
}

async function request<T>(
  path: string,
  init: RequestInit = {},
  options: { auth?: boolean } = {},
): Promise<{ data: T; message?: string }> {
  const base = getStudioBase();
  const token = options.auth === false ? '' : getStudioToken();
  const extraHeaders = (init.headers as Record<string, string> | undefined) || {};
  let response: Response;

  try {
    response = await fetch(buildUrl(base, path), {
      ...init,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...extraHeaders,
      },
      cache: 'no-store',
    });
  } catch {
    throw new StudioApiError(
      `تعذّر الاتصال بسيرفر الاستمارات (${base}). تحقق من الشبكة أو شغّل السيرفر المحلي: npm run studio`,
    );
  }

  const text = await response.text();
  let payload: any = null;
  try {
    payload = text ? JSON.parse(text) : null;
  } catch {
    throw new StudioApiError(`رد غير صالح من السيرفر (${response.status})`, response.status);
  }

  if (!response.ok || payload?.success === false) {
    const raw = payload?.error || payload?.message || `فشل الطلب (${response.status})`;
    if (response.status === 401) {
      if (typeof window !== 'undefined') {
        try { window.dispatchEvent(new CustomEvent('studio-unauthorized')); } catch { /* تجاهل */ }
      }
      throw new StudioApiError(`غير مصرّح — سجّل الدخول كأدمن ثم أعد المحاولة. (${raw})`, 401);
    }
    throw new StudioApiError(String(raw), response.status);
  }

  return { data: payload?.data as T, message: payload?.message };
}

// ── الصحة والمصادقة ─────────────────────────────────────────────────────────
export const fetchStudioHealth = () =>
  request<{
    ok: boolean;
    mode: 'local' | 'worker';
    model: string;
    has_openrouter_key: boolean;
    auth_required: boolean;
    forms: number;
    submissions: number;
  }>('/api/health');

/** تسجيل دخول الأدمن (نفس جلسة لوحة الإدارة) */
export async function studioLogin(email: string, password: string) {
  const { data } = await request<{ token: string; admin: any }>(
    '/api/auth/login',
    { method: 'POST', body: JSON.stringify({ email, password }) },
    { auth: false },
  );
  if (typeof window !== 'undefined' && data?.token) {
    try {
      window.localStorage.setItem('admin_token', data.token);
      window.localStorage.setItem('admin_user', JSON.stringify(data.admin || {}));
    } catch {
      /* تجاهل */
    }
  }
  return data;
}

export const isStudioAuthed = () => Boolean(getStudioToken());

// ── التوليد بالذكاء الاصطناعي ────────────────────────────────────────────────
export const generateFormWithAI = async (input: GenerateFormInput): Promise<GenerateFormResult> => {
  const { data } = await request<GenerateFormResult>('/api/ai/generate-form', {
    method: 'POST',
    body: JSON.stringify(input),
  });
  if (!data?.form) throw new Error('لم يتم استلام استمارة صالحة من الذكاء الاصطناعي');
  return data;
};

// ── إدارة الاستمارات ─────────────────────────────────────────────────────────
export const listForms = async (): Promise<StudioForm[]> => {
  const { data } = await request<StudioForm[]>('/api/studio/forms');
  return Array.isArray(data) ? data : [];
};

export const getForm = (id: number) => request<StudioForm>(`/api/studio/forms/${id}`);

export const createForm = (form: StudioForm) =>
  request<StudioForm>('/api/studio/forms', { method: 'POST', body: JSON.stringify(form) });

export const updateForm = (id: number, form: StudioForm) =>
  request<StudioForm>(`/api/studio/forms/${id}`, { method: 'PUT', body: JSON.stringify(form) });

export const deleteForm = (id: number) =>
  request<{ id: number }>(`/api/studio/forms/${id}`, { method: 'DELETE' });

export const duplicateForm = (id: number) =>
  request<StudioForm>(`/api/studio/forms/${id}/duplicate`, { method: 'POST' });

// ── المشاركات ────────────────────────────────────────────────────────────────
export const listSubmissions = (formId: number) =>
  request<SubmissionsResult>(`/api/studio/forms/${formId}/submissions`);

export const deleteSubmission = (formId: number, submissionId: number) =>
  request<{ id: number }>(`/api/studio/forms/${formId}/submissions/${submissionId}`, {
    method: 'DELETE',
  });

export const testSubmit = (formId: number, data: Record<string, any>) =>
  request<StudioSubmission>(`/api/studio/forms/${formId}/submissions`, {
    method: 'POST',
    body: JSON.stringify({ data }),
  });

// ── الواجهة العامة ───────────────────────────────────────────────────────────
export const getPublicForm = (slug: string) =>
  request<StudioForm>(`/api/public/forms/${encodeURIComponent(slug)}`);

export const submitPublicForm = (slug: string, data: Record<string, any>) =>
  request<{ id: number; message: string }>(
    `/api/public/forms/${encodeURIComponent(slug)}/submit`,
    { method: 'POST', body: JSON.stringify({ data }) },
  );
