'use client';
// app/components/admin/AdminCampaigns.tsx – Email campaigns (registrations + independent forms)
import { useCallback, useEffect, useMemo, useState } from 'react';
import RichEditor from './RichEditor';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'https://majarra-api.info1703.workers.dev';

// ─── Design tokens (matches the rest of the admin panel) ──────────────────────
const S = {
  inp: { background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(108,99,255,0.2)', borderRadius: '0.5rem', padding: '0.55rem 0.85rem', color: 'white', outline: 'none', width: '100%', fontSize: '0.9rem', colorScheme: 'dark' } as React.CSSProperties,
  btn: (color = '#6C63FF') => ({ background: color, color: 'white', border: 'none', borderRadius: '0.45rem', padding: '0.5rem 1.1rem', cursor: 'pointer', fontSize: '0.86rem', fontWeight: 600 } as React.CSSProperties),
  ghost: { background: 'rgba(255,255,255,0.06)', color: '#c7d2fe', border: '1px solid rgba(108,99,255,0.25)', borderRadius: '0.4rem', padding: '0.32rem 0.7rem', cursor: 'pointer', fontSize: '0.78rem', fontWeight: 600 } as React.CSSProperties,
  del: { background: '#ef444420', color: '#ef4444', border: '1px solid #ef444440', borderRadius: '0.4rem', padding: '0.32rem 0.7rem', cursor: 'pointer', fontSize: '0.78rem', fontWeight: 600 } as React.CSSProperties,
  card: { background: '#13102a', border: '1px solid rgba(108,99,255,0.15)', borderRadius: '0.85rem', padding: '1.25rem' } as React.CSSProperties,
  label: { fontSize: '0.78rem', color: '#94a3b8', marginBottom: '0.3rem', display: 'block', fontWeight: 600 } as React.CSSProperties,
  tag: (active: boolean, color = '#6C63FF') => ({
    padding: '0.25rem 0.75rem', borderRadius: 20, fontSize: '0.78rem', cursor: 'pointer',
    border: `1px solid ${active ? color : 'rgba(255,255,255,0.12)'}`,
    background: active ? color + '25' : 'transparent', color: active ? '#e2e8f0' : '#94a3b8',
    fontWeight: active ? 700 : 400,
  } as React.CSSProperties),
};

const STATUS_LABELS: Record<string, string> = {
  pending: '⏳ قيد الانتظار', approved: '✅ مقبول', rejected: '❌ مرفوض',
  waitlisted: '🔶 قائمة انتظار', cancelled: '🚫 ملغى', checked_in: '🎟️ حاضر', paid: '💳 مدفوع',
};
const TYPE_LABELS: Record<string, string> = {
  startup: '🚀 شركة ناشئة', general: '👤 حضور عام', investor: '💼 مستثمر',
  speaker: '🎙️ متحدث', sponsor: '🏅 راعي', media: '📹 إعلام',
};
const THEMES = [
  { key: 'purple', label: 'بنفسجي', color: '#6C63FF' },
  { key: 'blue',   label: 'أزرق',   color: '#2563eb' },
  { key: 'green',  label: 'أخضر',  color: '#059669' },
  { key: 'orange', label: 'برتقالي', color: '#ea580c' },
  { key: 'rose',   label: 'وردي',   color: '#be123c' },
  { key: 'teal',   label: 'فيروزي', color: '#0d9488' },
];
const VARIABLES = [
  { label: 'اسم المستلم', insert: '{{name}}' },
  { label: 'البريد', insert: '{{email}}' },
  { label: 'المدينة', insert: '{{city}}' },
  { label: 'الشركة', insert: '{{company}}' },
  { label: 'رقم التذكرة', insert: '{{ticket_code}}' },
  { label: 'اسم الاستمارة', insert: '{{form_title}}' },
];

const TEMPLATES = [
  {
    key: 'welcome', label: '👋 ترحيب',
    subject: 'أهلاً بك {{name}} — سعداء بانضمامك إلينا',
    body: '<h2>مرحباً {{name}} 👋</h2><p>يسعدنا أن نؤكد استلام مشاركتك. نتطلّع للقاءك قريباً!</p><p>إن كان لديك أي استفسار، ما عليك سوى الرد على هذه الرسالة.</p><p>مع خالص التحية،<br/><strong>فريق التنظيم</strong></p>',
  },
  {
    key: 'reminder', label: '⏰ تذكير',
    subject: 'تذكير: موعدك معنا يقترب {{name}}',
    body: '<h2>تذكير ودّي ⏰</h2><p>مرحباً {{name}}،</p><p>نذكّرك بأن موعد الحدث يقترب. يرجى التأكد من بياناتك وحضورك في الوقت المحدد.</p><ul><li>يرجى إحضار رقم التذكرة: <strong>{{ticket_code}}</strong></li><li>الحضور قبل الموعد بنصف ساعة</li></ul><p>بانتظارك!</p>',
  },
  {
    key: 'thanks', label: '🙏 شكر',
    subject: 'شكراً لك {{name}} على مشاركتك',
    body: '<h2>شكراً من القلب 🙏</h2><p>عزيزي/عزيزتي {{name}}،</p><p>نشكرك على مشاركتك معنا. وجودك أضاف قيمة كبيرة، ونتطلع للقائك في الفعاليات القادمة.</p><p>مع التحية،<br/><strong>فريق التنظيم</strong></p>',
  },
];

type Audience = 'registrations' | 'forms';
type Tab = 'compose' | 'history';
type Preview = {
  count: number; sample: any[]; truncated: boolean;
  duplicates_removed: number; invalid_skipped: number;
};

/** Multi-select chips used for statuses / types / cities. */
function MultiCheck({ options, selected, onChange, emptyLabel }: {
  options: { value: string; label: string }[];
  selected: string[];
  onChange: (next: string[]) => void;
  emptyLabel?: string;
}) {
  const toggle = (value: string) =>
    onChange(selected.includes(value) ? selected.filter((v) => v !== value) : [...selected, value]);

  if (!options.length) {
    return <span style={{ fontSize: '0.78rem', color: '#64748b' }}>{emptyLabel || 'لا توجد خيارات'}</span>;
  }
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
      {options.map((option) => (
        <button key={option.value} type="button" onClick={() => toggle(option.value)}
          style={S.tag(selected.includes(option.value))}>
          {option.label}
        </button>
      ))}
    </div>
  );
}

const chipStyle = (color: string): React.CSSProperties => ({
  padding: '0.2rem 0.6rem', borderRadius: 20, fontSize: '0.72rem', fontWeight: 700,
  background: color + '20', color, border: `1px solid ${color}40`,
});

const thStyle: React.CSSProperties = {
  textAlign: 'right', padding: '0.5rem', color: '#a5b4fc',
  borderBottom: '1px solid rgba(255,255,255,0.1)', whiteSpace: 'nowrap',
  position: 'sticky', top: 0, background: '#13102a',
};

const tdStyle: React.CSSProperties = {
  padding: '0.45rem 0.5rem', color: '#e2e8f0',
  borderBottom: '1px solid rgba(255,255,255,0.06)',
};

export default function AdminCampaigns({ eventId, token }: { eventId: number; token: string }) {
  const [tab, setTab] = useState<Tab>('compose');

  // ── Sources / audience ─────────────────────────────────────────────────────
  const [sources, setSources] = useState<any>(null);
  const [sourcesLoading, setSourcesLoading] = useState(true);
  const [audience, setAudience] = useState<Audience>('registrations');
  const [formIds, setFormIds] = useState<number[]>([]);
  const [formSearch, setFormSearch] = useState('');
  const [filters, setFilters] = useState<any>({
    status: ['approved'], reg_type: [], city: [], has_paid: null, date_from: '', date_to: '', search: '',
  });

  // ── Preview / selection ────────────────────────────────────────────────────
  const [preview, setPreview] = useState<Preview | null>(null);
  const [previewKey, setPreviewKey] = useState('');
  const [previewLoading, setPreviewLoading] = useState(false);
  const [selectAll, setSelectAll] = useState(false);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [recipientSearch, setRecipientSearch] = useState('');

  // ── Email content ──────────────────────────────────────────────────────────
  const [campaignName, setCampaignName] = useState('');
  const [subject, setSubject] = useState('');
  const [bodyHtml, setBodyHtml] = useState('');
  const [theme, setTheme] = useState('purple');
  const [testEmail, setTestEmail] = useState('');
  const [testSending, setTestSending] = useState(false);

  // ── Sending progress ───────────────────────────────────────────────────────
  const [sending, setSending] = useState(false);
  const [progress, setProgress] = useState<{ processed: number; total: number; sent: number; failed: number } | null>(null);

  // ── History ────────────────────────────────────────────────────────────────
  const [campaigns, setCampaigns] = useState<any[]>([]);
  const [campaignsLoading, setCampaignsLoading] = useState(false);
  const [detail, setDetail] = useState<any>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailSearch, setDetailSearch] = useState('');

  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const showMsg = (msg: string, isErr = false) => {
    if (isErr) setError(msg); else setSuccess(msg);
    setTimeout(() => { setError(''); setSuccess(''); }, 5000);
  };

  // ── Derived options ────────────────────────────────────────────────────────
  const statusOptions = useMemo(() => {
    const rows = sources?.registrations?.statuses || [];
    if (rows.length) {
      return rows.map((row: any) => ({
        value: String(row.status),
        label: `${STATUS_LABELS[row.status] || row.status} (${row.n})`,
      }));
    }
    return Object.keys(STATUS_LABELS).map((key) => ({ value: key, label: STATUS_LABELS[key] }));
  }, [sources]);

  const typeOptions = useMemo(() => {
    const rows = sources?.registrations?.types || [];
    if (rows.length) {
      return rows.map((row: any) => ({
        value: String(row.reg_type),
        label: `${TYPE_LABELS[row.reg_type] || row.reg_type} (${row.n})`,
      }));
    }
    return Object.keys(TYPE_LABELS).map((key) => ({ value: key, label: TYPE_LABELS[key] }));
  }, [sources]);

  const cityOptions = useMemo(
    () => (sources?.registrations?.cities || []).map((row: any) => ({
      value: String(row.city),
      label: `${row.city} (${row.n})`,
    })),
    [sources]
  );

  const filteredForms = useMemo(() => {
    const list: any[] = sources?.forms || [];
    const q = formSearch.trim().toLowerCase();
    if (!q) return list;
    return list.filter((f) => `${f.title} ${f.slug}`.toLowerCase().includes(q));
  }, [sources, formSearch]);

  const selectedForms = useMemo(
    () => (sources?.forms || []).filter((f: any) => formIds.includes(Number(f.id))),
    [sources, formIds]
  );
  const selectedSubmissions = useMemo(
    () => selectedForms.reduce((sum: number, f: any) => sum + Number(f.submissions || 0), 0),
    [selectedForms]
  );

  const activeFilters = useMemo(() => {
    const out: any = {};
    if (filters.status?.length) out.status = filters.status;
    if (filters.reg_type?.length) out.reg_type = filters.reg_type;
    if (filters.city?.length) out.city = filters.city;
    if (filters.has_paid !== null && filters.has_paid !== undefined) out.has_paid = filters.has_paid;
    if (filters.date_from) out.date_from = filters.date_from;
    if (filters.date_to) out.date_to = filters.date_to;
    if (filters.search) out.search = filters.search;
    return out;
  }, [filters]);

  const audienceKey = useMemo(
    () => JSON.stringify({ audience, formIds, filters: activeFilters }),
    [audience, formIds, activeFilters]
  );

  const previewStale = !!preview && previewKey !== audienceKey;
  const effectiveCount = !preview || previewStale
    ? 0
    : (selectAll || selectedIds.length === 0 ? preview.count : selectedIds.length);

  const visibleSample = useMemo(() => {
    const list: any[] = preview?.sample || [];
    const q = recipientSearch.trim().toLowerCase();
    if (!q) return list;
    return list.filter((p) => `${p.name} ${p.email} ${p.label || ''}`.toLowerCase().includes(q));
  }, [preview, recipientSearch]);

  // ── Data loading ───────────────────────────────────────────────────────────
  const loadSources = useCallback(async () => {
    setSourcesLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/events/${eventId}/campaigns/sources`, {
        headers: { Authorization: `Bearer ${token}` },
        cache: 'no-store',
      });
      const data = await res.json();
      if (data.success) setSources(data.data);
      else throw new Error(data.error);
    } catch (e: any) {
      showMsg(e?.message || 'تعذّر تحميل بيانات الحملات', true);
    } finally { setSourcesLoading(false); }
  }, [eventId, token]);

  const loadHistory = useCallback(async () => {
    setCampaignsLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/events/${eventId}/campaigns`, {
        headers: { Authorization: `Bearer ${token}` },
        cache: 'no-store',
      });
      const data = await res.json();
      setCampaigns(data.success ? (data.data || []) : []);
    } catch { setCampaigns([]); }
    setCampaignsLoading(false);
  }, [eventId, token]);

  useEffect(() => { loadSources(); }, [loadSources]);
  useEffect(() => { if (tab === 'history') loadHistory(); }, [tab, loadHistory]);
  useEffect(() => { setDetail(null); }, [tab]);

  // If the event has no approved registrations yet, don't hide everyone behind
  // the default "approved" filter — start with all statuses instead.
  useEffect(() => {
    const statuses = sources?.registrations?.statuses || [];
    if (!statuses.length) return;
    const approved = statuses.find((row: any) => row.status === 'approved');
    if (!approved || Number(approved.n) === 0) {
      setFilters((prev: any) => (
        prev.status?.length === 1 && prev.status[0] === 'approved' ? { ...prev, status: [] } : prev
      ));
    }
  }, [sources]);

  // ── Audience helpers ───────────────────────────────────────────────────────
  const toggleForm = (id: number) => {
    setFormIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
    setPreview(null); setSelectedIds([]); setSelectAll(false);
  };
  const selectAllForms = () => {
    setFormIds((sources?.forms || []).map((f: any) => Number(f.id)));
    setPreview(null); setSelectedIds([]); setSelectAll(false);
  };
  const clearForms = () => {
    setFormIds([]);
    setPreview(null); setSelectedIds([]); setSelectAll(false);
  };
  const switchAudience = (next: Audience) => {
    setAudience(next); setPreview(null); setSelectedIds([]); setSelectAll(false); setRecipientSearch('');
  };
  const toggleRecipient = (id: number) => {
    setSelectAll(false);
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const buildAudiencePayload = () => ({
    source: audience,
    form_ids: audience === 'forms' ? formIds : [],
    filters: audience === 'registrations' ? activeFilters : {},
    ids: !selectAll && selectedIds.length > 0 ? selectedIds : undefined,
  });

  // ── Preview recipients ─────────────────────────────────────────────────────
  const handlePreview = async () => {
    setPreviewLoading(true); setPreview(null); setPreviewKey(''); setSelectedIds([]); setSelectAll(false);
    try {
      const res = await fetch(`${API_BASE}/api/events/${eventId}/campaigns/preview`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(buildAudiencePayload()),
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error || 'فشل حساب المستلمين');
      setPreview(data.data);
      setPreviewKey(audienceKey);
    } catch (e: any) { showMsg(e?.message || 'فشل حساب المستلمين', true); }
    setPreviewLoading(false);
  };

  // ── Send (batched with progress) ───────────────────────────────────────────
  const handleSend = async () => {
    if (!subject.trim() || !bodyHtml.trim()) { showMsg('الموضوع ومحتوى البريد مطلوبان', true); return; }
    if (!preview) { showMsg('اعمل معاينة للمستلمين أولاً', true); return; }
    if (previewStale) { showMsg('تغيّر الجمهور — أعد المعاينة قبل الإرسال', true); return; }
    const total = effectiveCount;
    if (!total) { showMsg('لا يوجد مستلمون مطابقون', true); return; }

    const audienceLabel = audience === 'forms'
      ? `${formIds.length ? `${formIds.length} استمارة محددة` : 'كل الاستمارات'}`
      : 'المسجلين المطابقين للفلاتر';
    if (!confirm(`سيتم إرسال «${subject}» إلى ${total.toLocaleString('ar-EG')} مستلماً من ${audienceLabel}.\n\nهل تريد المتابعة؟`)) return;

    setSending(true);
    setProgress({ processed: 0, total, sent: 0, failed: 0 });
    let offset = 0;
    let campaignId = 0;
    let accSent = 0;
    let accFailed = 0;

    try {
      for (let guard = 0; guard < 1000; guard++) {
        const res = await fetch(`${API_BASE}/api/events/${eventId}/campaigns/send`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
          body: JSON.stringify({
            ...buildAudiencePayload(),
            name: campaignName,
            subject,
            body_html: bodyHtml,
            theme,
            offset,
            limit: 20,
            campaign_id: campaignId || undefined,
          }),
        });
        const data = await res.json();
        if (!data.success) throw new Error(data.error || 'فشل الإرسال');

        campaignId = data.data.campaign_id || campaignId;
        accSent += Number(data.data.sent || 0);
        accFailed += Number(data.data.failed || 0);
        setProgress({
          processed: Number(data.data.processed || 0),
          total: Number(data.data.total || total),
          sent: accSent,
          failed: accFailed,
        });

        if (data.data.done) break;
        if (!data.data.batch_size) break;
        offset = Number(data.data.processed || 0);
      }

      showMsg(`✅ اكتمل الإرسال — نجح ${accSent} وفشل ${accFailed}`);
      setPreview(null); setPreviewKey(''); setSelectedIds([]); setSelectAll(false);
      setProgress(null);
      loadHistory();
    } catch (e: any) {
      showMsg(e?.message || 'فشل الإرسال', true);
    }
    setSending(false);
  };

  // ── Test email ─────────────────────────────────────────────────────────────
  const handleTest = async () => {
    if (!testEmail.trim()) { showMsg('أدخل البريد الذي ستصل إليه الرسالة التجريبية', true); return; }
    if (!subject.trim() || !bodyHtml.trim()) { showMsg('الموضوع والمحتوى مطلوبان', true); return; }
    setTestSending(true);
    try {
      const res = await fetch(`${API_BASE}/api/events/${eventId}/campaigns/test`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ email: testEmail.trim(), subject, body_html: bodyHtml, theme }),
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error);
      showMsg(data.message || '✅ تم إرسال الرسالة التجريبية');
    } catch (e: any) { showMsg(e?.message || 'فشل إرسال الرسالة التجريبية', true); }
    setTestSending(false);
  };

  // ── History actions ────────────────────────────────────────────────────────
  const openDetail = async (id: number) => {
    setDetailLoading(true); setDetail({ id }); setDetailSearch('');
    try {
      const res = await fetch(`${API_BASE}/api/events/${eventId}/campaigns/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
        cache: 'no-store',
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error);
      setDetail(data.data);
    } catch (e: any) {
      showMsg(e?.message || 'تعذّر تحميل تفاصيل الحملة', true);
      setDetail(null);
    }
    setDetailLoading(false);
  };

  const deleteCampaign = async (campaign: any) => {
    if (!confirm(`حذف الحملة «${campaign.name || campaign.subject}» وسجل إرسالها؟`)) return;
    try {
      const res = await fetch(`${API_BASE}/api/events/${eventId}/campaigns/${campaign.id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error);
      showMsg('🗑️ تم حذف الحملة');
      setCampaigns((prev) => prev.filter((c) => c.id !== campaign.id));
      if (detail?.campaign?.id === campaign.id) setDetail(null);
    } catch (e: any) { showMsg(e?.message || 'فشل الحذف', true); }
  };

  const reuseCampaign = (campaign: any) => {
    setSubject(campaign.subject || '');
    setBodyHtml(campaign.body_html || '');
    setCampaignName(campaign.name || '');
    setTheme(campaign.theme || 'purple');
    setTab('compose');
    showMsg('📝 تم تحميل محتوى الحملة — حدّد الجمهور ثم أرسل');
  };

  const detailRecipients = useMemo(() => {
    const rows: any[] = detail?.recipients || [];
    const q = detailSearch.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((r) => `${r.name} ${r.email}`.toLowerCase().includes(q));
  }, [detail, detailSearch]);

  // ── UI helpers ─────────────────────────────────────────────────────────────
  const tabStyle = (active: boolean): React.CSSProperties => ({
    padding: '0.5rem 1.25rem', borderRadius: '0.45rem', border: 'none', cursor: 'pointer',
    fontWeight: 700, fontSize: '0.88rem',
    background: active ? '#6C63FF' : 'rgba(255,255,255,0.05)',
    color: active ? 'white' : '#94a3b8',
  });

  const updateFilters = (patch: any) => {
    setFilters((prev: any) => ({ ...prev, ...patch }));
    setPreview(null); setSelectedIds([]); setSelectAll(false);
  };

  const applyTemplate = (template: typeof TEMPLATES[number]) => {
    setSubject(template.subject);
    setBodyHtml(template.body);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {/* ── Header ── */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '1.45rem', fontWeight: 800, color: 'white', margin: 0 }}>📧 الحملات البريدية</h1>
          <p style={{ margin: '4px 0 0', color: '#94a3b8', fontSize: '0.82rem', lineHeight: 1.7 }}>
            أرسل رسائل احترافية إلى المسجلين في الحدث، أو إلى المسجلين في <strong style={{ color: '#a5b4fc' }}>الاستمارات المستقلة</strong> —
            استمارة واحدة، أو عدة استمارات، أو جميعها.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button style={tabStyle(tab === 'compose')} onClick={() => setTab('compose')}>✉️ إنشاء حملة</button>
          <button style={tabStyle(tab === 'history')} onClick={() => setTab('history')}>📋 السجل</button>
        </div>
      </div>

      {error && <div style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid #ef444440', borderRadius: '0.5rem', padding: '0.75rem', color: '#fca5a5' }}>❌ {error}</div>}
      {success && <div style={{ background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.3)', borderRadius: '0.5rem', padding: '0.75rem', color: '#86efac' }}>{success}</div>}

      {tab === 'compose' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {/* ── Step 1 · Audience ── */}
          <div style={S.card}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.9rem' }}>
              <div style={{ fontWeight: 800, color: '#c7d2fe', fontSize: '0.98rem' }}>١. اختر الجمهور</div>
              {sourcesLoading && <span style={{ color: '#64748b', fontSize: '0.78rem' }}>⏳ جارٍ التحميل...</span>}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(250px,1fr))', gap: '0.75rem' }}>
              {[
                { key: 'registrations' as Audience, icon: '📋', title: 'المسجلون في الحدث', desc: `إجمالي ${Number(sources?.registrations?.total || 0).toLocaleString('ar-EG')} تسجيل — فلترة بالحالة والنوع والمدينة والتاريخ` },
                { key: 'forms' as Audience, icon: '📝', title: 'الاستمارات المستقلة', desc: `${(sources?.forms || []).length} استمارة — أرسل لاستمارة واحدة أو عدة استمارات أو للكل` },
              ].map((option) => {
                const active = audience === option.key;
                return (
                  <button key={option.key} type="button" onClick={() => switchAudience(option.key)}
                    style={{
                      textAlign: 'right', cursor: 'pointer', borderRadius: '0.7rem', padding: '0.9rem 1rem',
                      background: active ? 'linear-gradient(135deg, rgba(108,99,255,0.28), rgba(139,92,246,0.14))' : 'rgba(255,255,255,0.03)',
                      border: `1px solid ${active ? '#6C63FF' : 'rgba(255,255,255,0.1)'}`,
                      color: 'white', display: 'flex', gap: '0.75rem', alignItems: 'flex-start',
                    }}>
                    <span style={{ fontSize: '1.4rem', lineHeight: 1 }}>{option.icon}</span>
                    <span style={{ flex: 1 }}>
                      <span style={{ display: 'block', fontWeight: 800, fontSize: '0.92rem' }}>
                        {option.title} {active && <span style={{ color: '#86efac', fontSize: '0.72rem' }}>✓</span>}
                      </span>
                      <span style={{ display: 'block', color: '#94a3b8', fontSize: '0.74rem', marginTop: 3, lineHeight: 1.6 }}>{option.desc}</span>
                    </span>
                  </button>
                );
              })}
            </div>

            {/* forms selector */}
            {audience === 'forms' && (
              <div style={{ marginTop: '1rem', borderTop: '1px solid rgba(108,99,255,0.15)', paddingTop: '1rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.6rem' }}>
                  <span style={{ color: '#94a3b8', fontSize: '0.82rem', fontWeight: 600 }}>
                    الاستمارات المحددة: <strong style={{ color: '#a5b4fc' }}>{formIds.length}</strong>
                    {' · '}{selectedSubmissions.toLocaleString('ar-EG')} مشاركة
                  </span>
                  <div style={{ display: 'flex', gap: '0.35rem' }}>
                    <button style={S.ghost} onClick={selectAllForms}>تحديد الكل</button>
                    <button style={S.ghost} onClick={clearForms}>إلغاء التحديد</button>
                  </div>
                </div>

                <input style={{ ...S.inp, marginBottom: '0.6rem' }} value={formSearch}
                  onChange={(e) => setFormSearch(e.target.value)} placeholder="🔍 ابحث عن استمارة بالاسم أو الرابط..." />

                {(sources?.forms || []).length === 0 ? (
                  <div style={{ textAlign: 'center', color: '#94a3b8', padding: '1.25rem', background: 'rgba(255,255,255,0.03)', borderRadius: '0.6rem', fontSize: '0.82rem' }}>
                    لا توجد استمارات مستقلة بعد — أنشئ واحدة من تبويب «الاستمارات المستقلة».
                  </div>
                ) : (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(250px,1fr))', gap: '0.5rem', maxHeight: 320, overflowY: 'auto' }}>
                    {filteredForms.map((form: any) => {
                      const active = formIds.includes(Number(form.id));
                      return (
                        <button key={form.id} type="button" onClick={() => toggleForm(Number(form.id))}
                          style={{
                            textAlign: 'right', cursor: 'pointer', borderRadius: '0.6rem', padding: '0.7rem 0.85rem',
                            background: active ? 'rgba(108,99,255,0.16)' : 'rgba(255,255,255,0.03)',
                            border: `1px solid ${active ? '#6C63FF' : 'rgba(255,255,255,0.1)'}`,
                            color: 'white',
                          }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem' }}>
                            <span style={{ fontWeight: 700, fontSize: '0.86rem' }}>{active ? '☑' : '☐'} {form.title}</span>
                            <span style={{ fontSize: '0.72rem', color: '#a5b4fc', whiteSpace: 'nowrap' }}>{form.submissions} مشاركة</span>
                          </div>
                          <div style={{ fontSize: '0.7rem', color: '#64748b', marginTop: 3, direction: 'ltr', textAlign: 'right' }}>/{form.slug}</div>
                        </button>
                      );
                    })}
                  </div>
                )}
                <p style={{ margin: '0.5rem 0 0', fontSize: '0.74rem', color: '#64748b' }}>
                  💡 إذا لم تحدد أي استمارة، سيتم الإرسال لكل المسجلين في <strong>جميع</strong> الاستمارات.
                </p>
              </div>
            )}
            {/* registration filters */}
            {audience === 'registrations' && (
              <div style={{ marginTop: '1rem', borderTop: '1px solid rgba(108,99,255,0.15)', paddingTop: '1rem', display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
                <div>
                  <label style={S.label}>حالة التسجيل</label>
                  <MultiCheck options={statusOptions} selected={filters.status} onChange={(v) => updateFilters({ status: v })} />
                </div>
                <div>
                  <label style={S.label}>نوع التسجيل</label>
                  <MultiCheck options={typeOptions} selected={filters.reg_type} onChange={(v) => updateFilters({ reg_type: v })} />
                </div>
                <div>
                  <label style={S.label}>المدينة</label>
                  <MultiCheck options={cityOptions} selected={filters.city} onChange={(v) => updateFilters({ city: v })} emptyLabel="لا توجد مدن مسجلة" />
                </div>
                {sources?.capabilities?.paid && (
                  <div>
                    <label style={S.label}>حالة الدفع</label>
                    <div style={{ display: 'flex', gap: '0.4rem' }}>
                      {[{ v: null, l: '🔘 الكل' }, { v: true, l: '✅ دفع' }, { v: false, l: '❌ لم يدفع' }].map((option) => (
                        <button key={String(option.v)} type="button" onClick={() => updateFilters({ has_paid: option.v })}
                          style={S.tag(filters.has_paid === option.v, '#10b981')}>{option.l}</button>
                      ))}
                    </div>
                  </div>
                )}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(170px,1fr))', gap: '0.75rem' }}>
                  <div>
                    <label style={S.label}>من تاريخ (التسجيل)</label>
                    <input type="date" style={S.inp} value={filters.date_from} onChange={(e) => updateFilters({ date_from: e.target.value })} />
                  </div>
                  <div>
                    <label style={S.label}>إلى تاريخ (التسجيل)</label>
                    <input type="date" style={S.inp} value={filters.date_to} onChange={(e) => updateFilters({ date_to: e.target.value })} />
                  </div>
                  <div>
                    <label style={S.label}>بحث بالاسم/البريد/الشركة</label>
                    <input style={S.inp} value={filters.search} onChange={(e) => updateFilters({ search: e.target.value })} placeholder="مثال: أحمد أو @gmail.com" />
                  </div>
                </div>
              </div>
            )}

            <div style={{ display: 'flex', gap: '0.6rem', marginTop: '1rem', alignItems: 'center', flexWrap: 'wrap' }}>
              <button style={{ ...S.btn('#3b82f6'), display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}
                onClick={handlePreview} disabled={previewLoading}>
                {previewLoading ? '⏳ جارٍ الحساب...' : '🔍 معاينة المستلمين'}
              </button>
              {preview && !previewStale && (
                <span style={{ color: '#86efac', fontSize: '0.84rem', fontWeight: 700 }}>
                  👥 {preview.count.toLocaleString('ar-EG')} مستلم صالح
                </span>
              )}
              {previewStale && <span style={{ color: '#fcd34d', fontSize: '0.8rem' }}>⚠️ تغيّر الجمهور — أعد المعاينة</span>}
            </div>
          </div>

          {/* ── Step 2 · Recipients preview ── */}
          {preview && !previewStale && (
            <div style={S.card}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '0.75rem' }}>
                <div>
                  <div style={{ fontWeight: 800, color: '#c7d2fe', fontSize: '0.96rem' }}>
                    ٢. المستلمون ({preview.count.toLocaleString('ar-EG')})
                  </div>
                  <div style={{ display: 'flex', gap: '0.4rem', marginTop: '0.35rem', flexWrap: 'wrap' }}>
                    {preview.duplicates_removed > 0 && (
                      <span style={{ fontSize: '0.7rem', padding: '0.1rem 0.5rem', borderRadius: 12, background: 'rgba(245,158,11,0.15)', color: '#fcd34d' }}>
                        🔁 حُذف {preview.duplicates_removed} بريد مكرر
                      </span>
                    )}
                    {preview.invalid_skipped > 0 && (
                      <span style={{ fontSize: '0.7rem', padding: '0.1rem 0.5rem', borderRadius: 12, background: 'rgba(239,68,68,0.12)', color: '#fca5a5' }}>
                        ⚠️ تم تجاهل {preview.invalid_skipped} بريد غير صالح
                      </span>
                    )}
                    <span style={{ fontSize: '0.7rem', padding: '0.1rem 0.5rem', borderRadius: 12, background: 'rgba(16,185,129,0.15)', color: '#86efac' }}>
                      ✅ جاهز للإرسال
                    </span>
                  </div>
                </div>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', color: '#e2e8f0', fontSize: '0.82rem', fontWeight: 700 }}>
                  <input type="checkbox" checked={selectAll}
                    onChange={(e) => { setSelectAll(e.target.checked); if (e.target.checked) setSelectedIds([]); }}
                    style={{ accentColor: '#6C63FF', width: 16, height: 16 }} />
                  إرسال للجميع ({preview.count.toLocaleString('ar-EG')})
                </label>
              </div>

              {!selectAll && preview.sample.length > 0 && (
                <input style={{ ...S.inp, marginBottom: '0.6rem' }} value={recipientSearch}
                  onChange={(e) => setRecipientSearch(e.target.value)} placeholder="🔍 ابحث في المستلمين بالاسم أو البريد..." />
              )}

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', maxHeight: 320, overflowY: 'auto' }}>
                {(selectAll ? preview.sample : visibleSample).map((person: any) => {
                  const checked = selectAll || selectedIds.includes(Number(person.id));
                  return (
                    <label key={`${person.source}-${person.id}`}
                      style={{
                        display: 'flex', alignItems: 'center', gap: '0.6rem', padding: '0.45rem 0.55rem',
                        borderRadius: '0.45rem', cursor: selectAll ? 'default' : 'pointer',
                        background: checked ? 'rgba(108,99,255,0.1)' : 'transparent',
                        border: '1px solid ' + (checked ? 'rgba(108,99,255,0.35)' : 'transparent'),
                      }}>
                      <input type="checkbox" checked={checked} disabled={selectAll}
                        onChange={() => toggleRecipient(Number(person.id))}
                        style={{ accentColor: '#6C63FF', flexShrink: 0 }} />
                      <span style={{ flex: 1, minWidth: 0 }}>
                        <span style={{ display: 'block', color: 'white', fontSize: '0.85rem', fontWeight: 700 }}>
                          {person.name || '— بدون اسم —'}
                        </span>
                        <span style={{ display: 'block', color: '#64748b', fontSize: '0.72rem' }}>
                          {person.email}
                          {person.city ? ` · ${person.city}` : ''}
                          {person.label ? ` · ${person.label}` : ''}
                          {audience === 'registrations' ? (person.has_paid ? ' · ✅ دفع' : '') : ''}
                        </span>
                      </span>
                    </label>
                  );
                })}
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap', marginTop: '0.75rem', borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: '0.7rem' }}>
                <span style={{ color: '#a5b4fc', fontSize: '0.82rem', fontWeight: 700 }}>
                  🎯 سيُرسل إلى {effectiveCount.toLocaleString('ar-EG')} مستلم
                </span>
                {preview.truncated && (
                  <span style={{ color: '#64748b', fontSize: '0.72rem' }}>تُعرض عينة من أول {preview.sample.length} — الإرسال يشمل الجميع</span>
                )}
              </div>
            </div>
          )}

          {/* ── Step 3 · Compose ── */}
          <div style={S.card}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.9rem' }}>
              <div style={{ fontWeight: 800, color: '#c7d2fe', fontSize: '0.98rem' }}>٣. محتوى البريد</div>
              <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
                {TEMPLATES.map((template) => (
                  <button key={template.key} type="button" style={S.ghost} onClick={() => applyTemplate(template)}>
                    {template.label}
                  </button>
                ))}
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(240px,1fr))', gap: '0.85rem' }}>
              <div>
                <label style={S.label}>اسم الحملة (للأرشيف)</label>
                <input style={S.inp} value={campaignName} onChange={(e) => setCampaignName(e.target.value)}
                  placeholder="مثال: ترحيب بمسجلي استمارة الشركات الناشئة" />
              </div>
              <div>
                <label style={S.label}>موضوع البريد *</label>
                <input style={S.inp} value={subject} onChange={(e) => setSubject(e.target.value)}
                  placeholder="مثال: أهلاً بك {{name}} في قمة S3" />
              </div>
              <div>
                <label style={S.label}>لون رأس الرسالة</label>
                <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                  {THEMES.map((option) => (
                    <button key={option.key} type="button" onClick={() => setTheme(option.key)}
                      title={option.label}
                      style={{
                        width: 30, height: 30, borderRadius: '50%', cursor: 'pointer',
                        background: option.color, border: theme === option.key ? '3px solid white' : '2px solid rgba(255,255,255,0.2)',
                      }} />
                  ))}
                </div>
              </div>
            </div>

            <div style={{ marginTop: '0.9rem' }}>
              <label style={S.label}>إدراج متغير شخصي داخل المحتوى</label>
              <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
                {VARIABLES.map((variable) => (
                  <button key={variable.insert} type="button"
                    onClick={() => setBodyHtml((prev) => `${prev || ''}<p>${variable.insert}</p>`)}
                    style={{ ...S.ghost, fontSize: '0.74rem' }}>
                    {variable.label}
                  </button>
                ))}
                {audience === 'forms' && (
                  <span style={{ fontSize: '0.72rem', color: '#64748b', alignSelf: 'center' }}>
                    + يمكنك استخدام أي حقل من الاستمارة مثل {'{{organization}}'}
                  </span>
                )}
              </div>
            </div>

            <div style={{ marginTop: '0.9rem' }}>
              <label style={S.label}>المحتوى *</label>
              <RichEditor value={bodyHtml} onChange={setBodyHtml} token={token} minHeight={260}
                placeholder="اكتب رسالتك هنا... يمكنك إدراج {{name}} لتخصيص الرسالة لكل مستلم." />
            </div>

            {/* Test email */}
            <div style={{ marginTop: '1rem', borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: '0.9rem', display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'flex-end' }}>
              <div style={{ flex: 1, minWidth: 220 }}>
                <label style={S.label}>📮 إرسال تجربة إلى بريدك</label>
                <input style={S.inp} value={testEmail} onChange={(e) => setTestEmail(e.target.value)}
                  placeholder="you@example.com" dir="ltr" type="email" />
              </div>
              <button style={S.ghost} onClick={handleTest} disabled={testSending || !testEmail.trim()}>
                {testSending ? '⏳ جارٍ الإرسال...' : 'إرسال تجربة'}
              </button>
            </div>

            {/* Send */}
            <div style={{ marginTop: '1rem', borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: '1rem' }}>
              {progress && (
                <div style={{ marginBottom: '0.85rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', color: '#c7d2fe', marginBottom: '0.3rem' }}>
                    <span>⏳ جارٍ الإرسال... {progress.processed.toLocaleString('ar-EG')} / {progress.total.toLocaleString('ar-EG')}</span>
                    <span style={{ color: '#86efac' }}>✅ {progress.sent} · <span style={{ color: '#fca5a5' }}>❌ {progress.failed}</span></span>
                  </div>
                  <div style={{ height: 10, borderRadius: 20, background: 'rgba(255,255,255,0.08)', overflow: 'hidden' }}>
                    <div style={{
                      height: '100%',
                      width: `${progress.total ? Math.min(100, Math.round((progress.processed / progress.total) * 100)) : 0}%`,
                      background: 'linear-gradient(90deg,#6C63FF,#8b5cf6)',
                      transition: 'width 0.3s ease',
                    }} />
                  </div>
                </div>
              )}

              <button
                onClick={handleSend}
                disabled={sending || !subject.trim() || !bodyHtml.trim() || !effectiveCount}
                style={{
                  ...S.btn(), padding: '0.75rem 2.4rem', fontSize: '0.95rem',
                  opacity: sending || !effectiveCount ? 0.55 : 1,
                  cursor: sending || !effectiveCount ? 'not-allowed' : 'pointer',
                  boxShadow: '0 8px 22px rgba(108,99,255,0.35)',
                }}>
                {sending
                  ? '⏳ جارٍ الإرسال...'
                  : effectiveCount
                    ? `📤 إرسال إلى ${effectiveCount.toLocaleString('ar-EG')} مستلم`
                    : '📤 إرسال (اعمل معاينة أولاً)'}
              </button>

              {!preview && (
                <p style={{ margin: '0.5rem 0 0', color: '#fcd34d', fontSize: '0.76rem' }}>
                  ⚠️ يجب عمل «معاينة المستلمين» أولاً حتى نتمكن من حساب العدد بدقة قبل الإرسال.
                </p>
              )}
              {preview && !previewStale && (
                <p style={{ margin: '0.5rem 0 0', color: '#64748b', fontSize: '0.74rem' }}>
                  يتم الإرسال على دفعات آمنة مع تخصيص المتغيرات لكل مستلم، ويُسجَّل كل إرسال في الأرشيف تلقائياً.
                </p>
              )}
            </div>

          </div>

        </div>
      )}

      {/* ── History ── */}
      {tab === 'history' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {detail && (
            <div style={S.card}>
              {detailLoading || !detail.campaign ? (
                <div style={{ color: '#94a3b8', textAlign: 'center', padding: '1.5rem' }}>⏳ جارٍ تحميل تفاصيل الحملة...</div>
              ) : (
                <>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.6rem', marginBottom: '0.75rem' }}>
                    <div>
                      <div style={{ color: 'white', fontWeight: 800, fontSize: '1rem' }}>📊 {detail.campaign.name || detail.campaign.subject}</div>
                      <div style={{ color: '#94a3b8', fontSize: '0.8rem', marginTop: 3 }}>{detail.campaign.subject}</div>
                    </div>
                    <button style={S.del} onClick={() => setDetail(null)}>إغلاق</button>
                  </div>

                  <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', marginBottom: '0.85rem' }}>
                    <span style={{ ...chipStyle('#6C63FF') }}>{detail.campaign.source === 'forms' ? '📝 استمارات مستقلة' : '📋 المسجلون في الحدث'}</span>
                    <span style={chipStyle('#10b981')}>✅ أُرسل {detail.campaign.total_sent || 0}</span>
                    <span style={chipStyle('#ef4444')}>❌ فشل {detail.campaign.total_failed || 0}</span>
                    <span style={chipStyle('#3b82f6')}>👥 {detail.campaign.total_recipients || 0} مستلم</span>
                    <span style={chipStyle('#8b5cf6')}>
                      {detail.campaign.sent_at ? new Date(String(detail.campaign.sent_at).replace(' ', 'T')).toLocaleString('ar-EG') : '—'}
                    </span>
                  </div>

                  {detail.campaign.body_html && (
                    <details style={{ marginBottom: '0.9rem' }}>
                      <summary style={{ cursor: 'pointer', color: '#a5b4fc', fontSize: '0.83rem', fontWeight: 700 }}>👁 عرض محتوى الرسالة</summary>
                      <div style={{ marginTop: '0.6rem', background: 'white', borderRadius: '0.5rem', padding: '1rem', direction: 'rtl' }}
                        dangerouslySetInnerHTML={{ __html: detail.campaign.body_html }} />
                    </details>
                  )}

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.5rem' }}>
                    <span style={{ color: '#c7d2fe', fontSize: '0.85rem', fontWeight: 700 }}>
                      📬 سجل الإرسال ({(detail.recipients || []).length})
                    </span>
                    <input style={{ ...S.inp, maxWidth: 260 }} value={detailSearch}
                      onChange={(e) => setDetailSearch(e.target.value)} placeholder="🔍 بحث بالبريد أو الاسم..." />
                  </div>

                  <div style={{ maxHeight: 340, overflowY: 'auto', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '0.5rem' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.8rem' }}>
                      <thead>
                        <tr>
                          <th style={thStyle}>الاسم</th>
                          <th style={thStyle}>البريد</th>
                          <th style={thStyle}>المصدر</th>
                          <th style={thStyle}>الحالة</th>
                        </tr>
                      </thead>
                      <tbody>
                        {detailRecipients.slice(0, 500).map((row: any) => (
                          <tr key={row.id}>
                            <td style={tdStyle}>{row.name || '—'}</td>
                            <td style={{ ...tdStyle, direction: 'ltr', textAlign: 'right' }}>{row.email}</td>
                            <td style={tdStyle}>{row.source === 'forms' ? '📝 استمارة' : '📋 تسجيل'}</td>
                            <td style={tdStyle} title={row.error || ''}>
                              {row.status === 'sent'
                                ? <span style={{ color: '#86efac' }}>✅ نجح</span>
                                : <span style={{ color: '#fca5a5' }}>❌ فشل</span>}
                            </td>
                          </tr>
                        ))}
                        {detailRecipients.length === 0 && (
                          <tr><td colSpan={4} style={{ ...tdStyle, textAlign: 'center', color: '#64748b' }}>لا يوجد سجل إرسال بعد</td></tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </>
              )}
            </div>
          )}

          <div style={S.card}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.85rem' }}>
              <div style={{ fontWeight: 800, color: '#c7d2fe', fontSize: '0.98rem' }}>
                📋 سجل الحملات ({campaigns.length})
              </div>
              <button style={S.ghost} onClick={loadHistory} disabled={campaignsLoading}>
                {campaignsLoading ? '⏳ جارٍ التحديث...' : '🔄 تحديث'}
              </button>
            </div>

            {campaignsLoading && campaigns.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '2rem', color: '#94a3b8' }}>⏳ جارٍ التحميل...</div>
            ) : campaigns.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '3rem', color: '#94a3b8' }}>
                <div style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>📭</div>
                <p style={{ margin: 0 }}>لم يتم إرسال أي حملة بعد</p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {campaigns.map((campaign: any) => {
                  const statusMeta = campaign.status === 'sent'
                    ? { label: '✅ مكتملة', bg: 'rgba(16,185,129,0.15)', color: '#86efac' }
                    : campaign.status === 'failed'
                      ? { label: '❌ فشلت', bg: 'rgba(239,68,68,0.12)', color: '#fca5a5' }
                      : campaign.status === 'sending'
                        ? { label: '⏳ قيد الإرسال', bg: 'rgba(245,158,11,0.15)', color: '#fcd34d' }
                        : { label: '📝 مسودة', bg: 'rgba(107,114,128,0.15)', color: '#9ca3af' };
                  return (
                    <div key={campaign.id} style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(108,99,255,0.15)', borderRadius: '0.7rem', padding: '0.9rem 1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.75rem' }}>
                      <div style={{ flex: 1, minWidth: 240 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                          <span style={{ color: 'white', fontWeight: 800, fontSize: '0.93rem' }}>{campaign.name || campaign.subject}</span>
                          <span style={{ padding: '0.15rem 0.55rem', borderRadius: 20, fontSize: '0.68rem', fontWeight: 700, background: statusMeta.bg, color: statusMeta.color }}>
                            {statusMeta.label}
                          </span>
                        </div>
                        <div style={{ color: '#94a3b8', fontSize: '0.78rem', marginTop: 2 }}>{campaign.subject}</div>
                        <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap', marginTop: '0.45rem' }}>
                          <span style={chipStyle('#6C63FF')}>
                            {campaign.source === 'forms'
                              ? `📝 ${(campaign.form_ids || []).length ? `${(campaign.form_ids || []).length} استمارة` : 'كل الاستمارات'}`
                              : '📋 تسجيلات الحدث'}
                          </span>
                          <span style={chipStyle('#64748b')}>
                            {campaign.sent_at
                              ? new Date(String(campaign.sent_at).replace(' ', 'T')).toLocaleString('ar-EG')
                              : campaign.created_at ? new Date(String(campaign.created_at).replace(' ', 'T')).toLocaleString('ar-EG') : '—'}
                          </span>
                        </div>
                      </div>

                      <div style={{ display: 'flex', gap: '0.9rem', alignItems: 'center', flexWrap: 'wrap' }}>
                        <div style={{ textAlign: 'center' }}>
                          <div style={{ color: '#86efac', fontWeight: 800 }}>{campaign.total_sent || 0}</div>
                          <div style={{ color: '#64748b', fontSize: '0.68rem' }}>أُرسل</div>
                        </div>
                        {Number(campaign.total_failed || 0) > 0 && (
                          <div style={{ textAlign: 'center' }}>
                            <div style={{ color: '#fca5a5', fontWeight: 800 }}>{campaign.total_failed}</div>
                            <div style={{ color: '#64748b', fontSize: '0.68rem' }}>فشل</div>
                          </div>
                        )}
                        <div style={{ textAlign: 'center' }}>
                          <div style={{ color: '#a5b4fc', fontWeight: 800 }}>{campaign.total_recipients || 0}</div>
                          <div style={{ color: '#64748b', fontSize: '0.68rem' }}>المستهدفون</div>
                        </div>
                        <div style={{ display: 'flex', gap: '0.3rem', flexWrap: 'wrap' }}>
                          <button style={S.ghost} onClick={() => openDetail(Number(campaign.id))}>📊 تفاصيل</button>
                          <button style={S.ghost} onClick={() => reuseCampaign(campaign)} title="تحميل نفس المحتوى في محرر حملة جديدة">♻️ إعادة استخدام</button>
                          <button style={S.del} onClick={() => deleteCampaign(campaign)}>🗑️</button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

        </div>
      )}

    </div>
  );
}

