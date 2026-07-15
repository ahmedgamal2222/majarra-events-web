import type { Metadata } from 'next';
import EventLandingClient from './Client';

export async function generateStaticParams() {
  return [{ slug: 'majarra-event-2026' }];
}

export const metadata: Metadata = {
  title: 'المجرة الحضارية — أحداث وفعاليات',
  description: 'منصة أحداث وفعاليات المجرة الحضارية',
  openGraph: {
    title: 'المجرة الحضارية',
    description: 'أحداث وفعاليات المجرة الحضارية',
  },
};

export default function EventPage() {
  return <EventLandingClient />;
}