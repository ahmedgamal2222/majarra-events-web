import type { Metadata } from 'next';
import ArchiveClient from './ArchiveClient';

export const metadata: Metadata = {
  title: 'ارشيف الاحداث - المجرة الحضارية',
  description: 'جميع نسخ الاحداث',
};

export default function ArchivePage() {
  return <ArchiveClient />;
}
