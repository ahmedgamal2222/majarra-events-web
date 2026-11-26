import type { Metadata } from 'next';
import EventLandingClient from './Client';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'https://majarra-api.info1703.workers.dev';

export async function generateStaticParams() {
  try {
    const res = await fetch(`${API_BASE}/api/events`, { cache: 'no-store' });
    const data = await res.json();
    if (data.success && data.data?.length > 0) {
      return (data.data as any[]).map((e: any) => ({ slug: e.slug }));
    }
  } catch {}
  return [{ slug: 'majarra-event-2026' }];
}

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  try {
    const res = await fetch(`${API_BASE}/api/events/${params.slug}`, { cache: 'no-store' });
    const data = await res.json();
    if (data.success && data.data) {
      const event = data.data;
      return {
        title: event.name_ar || event.name || 'المجرة الحضارية',
        description: event.tagline_ar || event.description_ar || '',
        openGraph: {
          title: event.name_ar || event.name,
          description: event.tagline_ar || '',
          images: event.cover_image ? [event.cover_image] : [],
        },
      };
    }
  } catch {}
  return {
    title: 'المجرة الحضارية — أحداث وفعاليات',
    description: 'منصة أحداث وفعاليات المجرة الحضارية',
  };
}

export default function EventPage({ params }: { params: { slug: string } }) {
  return <EventLandingClient slug={params.slug} />;
}

