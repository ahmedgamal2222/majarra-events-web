'use client';
import { useState, useEffect, useRef } from 'react';
import { uploadMedia } from '../../../lib/api';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'https://majarra-api.info1703.workers.dev';

const S = {
  inp: { background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '0.5rem', padding: '0.55rem 0.85rem', color: 'white', outline: 'none', width: '100%', fontSize: '0.9rem', colorScheme: 'dark' } as React.CSSProperties,
  btn: (color = '#6C63FF', ghost = false) => ({ background: ghost ? 'transparent' : color, color: ghost ? '#94a3b8' : 'white', border: ghost ? '1px solid rgba(255,255,255,0.15)' : 'none', borderRadius: '0.5rem', padding: '0.5rem 1.2rem', cursor: 'pointer', fontSize: '0.85rem', fontWeight: 600, whiteSpace: 'nowrap' } as React.CSSProperties),
  card: { background: '#13102a', border: '1px solid rgba(108,99,255,0.15)', borderRadius: '1rem', padding: '1.25rem' } as React.CSSProperties,
  label: { fontSize: '0.78rem', color: '#94a3b8', marginBottom: '0.3rem', display: 'block' } as React.CSSProperties,
};

interface ThemeColors {
  primary?: string; primary_dark?: string; accent?: string;
  bg_dark?: string; bg_card?: string; text?: string; text_muted?: string; heading?: string;
  navbar_bg_dark?: string; navbar_bg_light?: string; navbar_blur?: string; navbar_border?: string;
  // ── الوضع النهاري ──
  bg_light?: string; bg_card_light?: string; text_light?: string; text_muted_light?: string;
  heading_light?: string; border_light?: string; panel_light?: string; footer_bg_light?: string;
  event_nav_bg_light?: string; option_bg_light?: string;
  // ── الأحجام (الخطوط) ──
  fs_hero?: number; fs_hero_sub?: number; fs_section?: number; fs_card_title?: number;
  fs_body?: number; fs_small?: number; fs_nav?: number;
  // ── خلفيات الأقسام ──
  section_hero_bg?: string; section_stats_bg?: string; section_about_bg?: string;
  section_agenda_bg?: string; section_speakers_bg?: string; section_video_bg?: string;
  section_venue_bg?: string; section_faq_bg?: string; section_sponsors_bg?: string;
  section_register_bg?: string; section_tickets_bg?: string; section_tickets_bg_light?: string;
  // ── الشعار ──
    logo_navbar_height?: number; logo_hero_height?: number; logo_bg?: string; logo_padding?: number; logo_radius?: number;
  // ─── Hero background (managed in its own editor tab) ──────────────────────────
  hero_bg_type?: 'none' | 'image' | 'video' | 'youtube';
  hero_bg_image?: string; hero_bg_video?: string; hero_bg_youtube?: string;
  hero_bg_overlay?: string; hero_bg_pos?: string; hero_align?: 'center'|'right'|'left'; hero_y?: 'center'|'top'|'bottom';
  // ─── الأزرار والتدرجات ───
  btn_primary_bg?: string; btn_primary_bg2?: string; btn_primary_color?: string;
  btn_outline_color?: string; btn_radius?: number;
  btn_primary_hover?: string; btn_outline_hover?: string; link_hover?: string;
  btn_gradient_angle?: number;
  gradient_text_from?: string; gradient_text_to?: string; gradient_text_enabled?: string;
  // ─── تموضع الأقسام (حشوة padding علوية/سفلية/يمنى/يسرى لكل سكشن) ───
  section_hero_pad_top?: number; section_hero_pad_bottom?: number; section_hero_pad_left?: number; section_hero_pad_right?: number;
  section_stats_pad_top?: number; section_stats_pad_bottom?: number; section_stats_pad_left?: number; section_stats_pad_right?: number;
  section_about_pad_top?: number; section_about_pad_bottom?: number; section_about_pad_left?: number; section_about_pad_right?: number;
  section_agenda_pad_top?: number; section_agenda_pad_bottom?: number; section_agenda_pad_left?: number; section_agenda_pad_right?: number;
  section_speakers_pad_top?: number; section_speakers_pad_bottom?: number; section_speakers_pad_left?: number; section_speakers_pad_right?: number;
  section_video_pad_top?: number; section_video_pad_bottom?: number; section_video_pad_left?: number; section_video_pad_right?: number;
  section_venue_pad_top?: number; section_venue_pad_bottom?: number; section_venue_pad_left?: number; section_venue_pad_right?: number;
  section_faq_pad_top?: number; section_faq_pad_bottom?: number; section_faq_pad_left?: number; section_faq_pad_right?: number;
  section_sponsors_pad_top?: number; section_sponsors_pad_bottom?: number; section_sponsors_pad_left?: number; section_sponsors_pad_right?: number;
  section_register_pad_top?: number; section_register_pad_bottom?: number; section_register_pad_left?: number; section_register_pad_right?: number;
  section_tickets_pad_top?: number; section_tickets_pad_bottom?: number; section_tickets_pad_left?: number; section_tickets_pad_right?: number;
  // ─── لون نهاية التدرج لكل سكشن (اختياري) ───
  section_hero_bg2?: string; section_stats_bg2?: string; section_about_bg2?: string;
  section_agenda_bg2?: string; section_speakers_bg2?: string; section_video_bg2?: string;
  section_venue_bg2?: string; section_faq_bg2?: string; section_sponsors_bg2?: string;
  section_register_bg2?: string; section_tickets_bg2?: string;
  // ─── بطاقات المتحدثين ───
  spk_photo_w?: number; spk_photo_h?: number; spk_photo_shape?: string; spk_photo_radius?: number;
  spk_align?: string; spk_cols?: number; spk_gap?: number; spk_equal_h?: number;
  spk_photo_mb?: number; spk_name_mt?: number; spk_role_mt?: number; spk_company_mt?: number;
  spk_role_mode?: string;
  // ─── صفحة المدونات ───
  blg_max_width?: number; blg_title_fs?: number; blg_header_pad?: number;
  blg_card_radius?: number; blg_card_gap?: number; blg_title_mt?: number; blg_desc_mt?: number;
  // ─── الفوتر ───
  ftr_pad_top?: number; ftr_pad_bottom?: number; ftr_pad_left?: number; ftr_pad_right?: number;
  ftr_show_image?: number; ftr_image?: string; ftr_image_w?: number; ftr_image_h?: number;
  ftr_image_radius?: number; ftr_image_mb?: number; ftr_align?: string; ftr_text_size?: number; ftr_gap?: number;
  // ─── صورة داخل الـ Hero ───
  hero_img_show?: number; hero_img_src?: string; hero_img_w?: number; hero_img_h?: number;
  hero_img_radius?: number; hero_img_mt?: number; hero_img_mb?: number; hero_img_pos?: string;
  // ─── استبدال الاختصار (S3) واسم الحدث بصور ───
  hero_abbr_type?: 'text'|'image'; hero_abbr_image?: string; hero_abbr_image_w?: number; hero_abbr_image_h?: number;
  hero_abbr_image_radius?: number; hero_abbr_image_mt?: number; hero_abbr_image_mb?: number;
  hero_name_type?: 'text'|'image'; hero_name_image?: string; hero_name_image_w?: number; hero_name_image_h?: number;
  hero_name_image_radius?: number; hero_name_image_mt?: number; hero_name_image_mb?: number;
  // ─── أشكال العناصر (Figma-like) ───
  card_radius?: number; card_border_w?: number; card_shadow?: 'none'|'soft'|'medium'|'strong';
  badge_radius?: number; badge_pad_x?: number; badge_pad_y?: number; badge_bg?: string;
  input_radius?: number; section_gap?: number; section_radius?: number;
  section_border_w?: number; section_border?: string;
  title_align?: 'center'|'right'|'left'; image_radius?: number;
}

const BASE_THEME: ThemeColors = {
  primary: '#6C63FF', primary_dark: '#4f46e5', accent: '#f59e0b',
  bg_dark: '#0d0b1a', bg_card: '#13102a', text: '#e2e8f0', text_muted: '#94a3b8', heading: '#ffffff',
  navbar_bg_dark: 'rgba(13,11,26,0.88)', navbar_bg_light: 'rgba(255,255,255,0.98)', navbar_blur: 'on', navbar_border: 'rgba(108,99,255,0.25)',
  bg_light: '#ffffff', bg_card_light: '#ffffff', text_light: '#0f172a', text_muted_light: '#475569',
  heading_light: '#0f172a', border_light: 'rgba(108,99,255,0.16)', panel_light: '#ffffff',
  footer_bg_light: '#f8fafc', event_nav_bg_light: '#ffffff', option_bg_light: '#ffffff',
  section_tickets_bg_light: '#ffffff',
  fs_hero: 72, fs_hero_sub: 30, fs_section: 32, fs_card_title: 17, fs_body: 16, fs_small: 13, fs_nav: 14,
  section_hero_bg: 'transparent', section_stats_bg: 'transparent', section_about_bg: 'transparent',
  section_agenda_bg: 'rgba(108,99,255,0.03)', section_speakers_bg: 'transparent',
  section_video_bg: 'rgba(108,99,255,0.04)', section_venue_bg: 'rgba(0,0,0,0.3)',
  section_faq_bg: 'rgba(108,99,255,0.03)', section_sponsors_bg: 'rgba(108,99,255,0.03)',
  section_register_bg: 'transparent', section_tickets_bg: '#0d0b1a',
  logo_navbar_height: 56, logo_hero_height: 100, logo_bg: 'rgba(255,255,255,0.95)', logo_padding: 8, logo_radius: 12,
  // ── خلفية الـ Hero ──
  hero_bg_type: 'none', hero_bg_overlay: 'rgba(13,11,26,0.55)', hero_bg_pos: 'center',
  hero_align: 'center', hero_y: 'center',
  // ── الأزرار والتدرجات (افتراضات) ──
  btn_primary_bg: '#6C63FF', btn_primary_bg2: '#4f46e5', btn_primary_color: '#ffffff',
  btn_outline_color: '#6C63FF', btn_radius: 8,
  btn_primary_hover: '#5a4bf0', btn_outline_hover: '#6C63FF', link_hover: '#6C63FF',
  btn_gradient_angle: 135,
  gradient_text_from: '#6C63FF', gradient_text_to: '#f59e0b', gradient_text_enabled: '1',
  // ── أشكال العناصر (افتراضات) ──
  card_radius: 16, card_border_w: 1, card_shadow: 'none',
  badge_radius: 9999, badge_pad_x: 0, badge_pad_y: 0, badge_bg: 'transparent',
  input_radius: 8, section_gap: 0, section_radius: 0,
  section_border_w: 0, section_border: 'transparent', title_align: 'center', image_radius: 12,
  // ── تموضع الأقسام (حشوات افتراضية) ──
  section_hero_pad_top: 128, section_hero_pad_bottom: 80, section_hero_pad_left: 24, section_hero_pad_right: 24,
  section_stats_pad_top: 80, section_stats_pad_bottom: 80, section_stats_pad_left: 24, section_stats_pad_right: 24,
  section_about_pad_top: 80, section_about_pad_bottom: 80, section_about_pad_left: 24, section_about_pad_right: 24,
  section_agenda_pad_top: 80, section_agenda_pad_bottom: 80, section_agenda_pad_left: 24, section_agenda_pad_right: 24,
  section_speakers_pad_top: 80, section_speakers_pad_bottom: 80, section_speakers_pad_left: 24, section_speakers_pad_right: 24,
  section_video_pad_top: 80, section_video_pad_bottom: 80, section_video_pad_left: 24, section_video_pad_right: 24,
  section_venue_pad_top: 80, section_venue_pad_bottom: 80, section_venue_pad_left: 24, section_venue_pad_right: 24,
  section_faq_pad_top: 80, section_faq_pad_bottom: 80, section_faq_pad_left: 24, section_faq_pad_right: 24,
  section_sponsors_pad_top: 64, section_sponsors_pad_bottom: 64, section_sponsors_pad_left: 24, section_sponsors_pad_right: 24,
  section_register_pad_top: 80, section_register_pad_bottom: 80, section_register_pad_left: 24, section_register_pad_right: 24,
  section_tickets_pad_top: 80, section_tickets_pad_bottom: 80, section_tickets_pad_left: 24, section_tickets_pad_right: 24,
  // ── بطاقات المتحدثين (افتراضات) ──
  spk_photo_w: 80, spk_photo_h: 80, spk_photo_shape: 'circle', spk_photo_radius: 16,
  spk_align: 'center', spk_cols: 4, spk_gap: 24, spk_equal_h: 1,
  spk_photo_mb: 16, spk_name_mt: 4, spk_role_mt: 6, spk_company_mt: 4,
  spk_role_mode: 'show',
  // ── صفحة المدونات (افتراضات) ──
  blg_max_width: 1100, blg_title_fs: 32, blg_header_pad: 32,
  blg_card_radius: 16, blg_card_gap: 20, blg_title_mt: 12, blg_desc_mt: 4,
  // ── الفوتر (افتراضات) ──
  ftr_pad_top: 24, ftr_pad_bottom: 24, ftr_pad_left: 24, ftr_pad_right: 24,
  ftr_show_image: 0, ftr_image: '', ftr_image_w: 120, ftr_image_h: 0,
  ftr_image_radius: 12, ftr_image_mb: 12, ftr_align: 'center', ftr_text_size: 13, ftr_gap: 24,
  // ── صورة داخل الـ Hero (افتراضات) ──
  hero_img_show: 0, hero_img_src: '', hero_img_w: 320, hero_img_h: 0,
  hero_img_radius: 16, hero_img_mt: 0, hero_img_mb: 16, hero_img_pos: 'below_badge',
  // ── استبدال الاختصار (S3) واسم الحدث بصور (افتراضات) ──
  hero_abbr_type: 'text', hero_abbr_image: '', hero_abbr_image_w: 220, hero_abbr_image_h: 0,
  hero_abbr_image_radius: 0, hero_abbr_image_mt: 0, hero_abbr_image_mb: 16,
  hero_name_type: 'text', hero_name_image: '', hero_name_image_w: 360, hero_name_image_h: 0,
  hero_name_image_radius: 0, hero_name_image_mt: 0, hero_name_image_mb: 16,
};
const PRESETS: { name: string; emoji: string; colors: ThemeColors }[] = [
  { name: 'البنفسجي', emoji: '🟣', colors: { primary:'#6C63FF', primary_dark:'#4f46e5', accent:'#f59e0b', bg_dark:'#0d0b1a', bg_card:'#13102a', text:'#e2e8f0', text_muted:'#94a3b8', heading:'#ffffff', navbar_bg_dark:'rgba(13,11,26,0.88)', navbar_bg_light:'rgba(255,255,255,0.98)', navbar_blur:'on', navbar_border:'rgba(108,99,255,0.25)', heading_light:'#0f172a', text_light:'#0f172a', text_muted_light:'#475569', bg_light:'#f5f6fc' } },
  { name: 'الأزرق', emoji: '🔵', colors: { primary:'#2563eb', primary_dark:'#1d4ed8', accent:'#f59e0b', bg_dark:'#0a0f1e', bg_card:'#111827', text:'#e2e8f0', text_muted:'#9ca3af', heading:'#ffffff', navbar_bg_dark:'rgba(10,15,30,0.9)', navbar_bg_light:'#ffffff', navbar_blur:'on', navbar_border:'rgba(37,99,235,0.25)', heading_light:'#0f172a', text_light:'#0f172a', text_muted_light:'#475569', bg_light:'#f8fafc' } },
  { name: 'الأخضر', emoji: '🟢', colors: { primary:'#10b981', primary_dark:'#059669', accent:'#f59e0b', bg_dark:'#0a1a14', bg_card:'#0f2119', text:'#d1fae5', text_muted:'#6ee7b7', heading:'#ecfdf5', navbar_bg_dark:'rgba(10,26,20,0.9)', navbar_bg_light:'#f0fdf4', navbar_blur:'on', navbar_border:'rgba(16,185,129,0.25)', heading_light:'#064e3b', text_light:'#111827', text_muted_light:'#4b5563', bg_light:'#f8fdfb' } },
  { name: 'الذهبي', emoji: '🟡', colors: { primary:'#d97706', primary_dark:'#b45309', accent:'#6C63FF', bg_dark:'#0f0c02', bg_card:'#1c1703', text:'#fef3c7', text_muted:'#fcd34d', heading:'#fffbeb', navbar_bg_dark:'rgba(15,12,2,0.9)', navbar_bg_light:'#fffbeb', navbar_blur:'off', navbar_border:'rgba(217,119,6,0.3)', heading_light:'#451a03', text_light:'#1f2937', text_muted_light:'#57534e', bg_light:'#fff9eb' } },
  { name: 'الوردي', emoji: '🩷', colors: { primary:'#ec4899', primary_dark:'#db2777', accent:'#8b5cf6', bg_dark:'#160a12', bg_card:'#1f0e1b', text:'#fce7f3', text_muted:'#f9a8d4', heading:'#fdf2f8', navbar_bg_dark:'rgba(22,10,18,0.9)', navbar_bg_light:'#fdf2f8', navbar_blur:'on', navbar_border:'rgba(236,72,153,0.25)', heading_light:'#831843', text_light:'#1f2937', text_muted_light:'#6b7280', bg_light:'#fdf4fa' } },
  { name: 'الرمادي', emoji: '⚫', colors: { primary:'#6b7280', primary_dark:'#4b5563', accent:'#3b82f6', bg_dark:'#111827', bg_card:'#1f2937', text:'#f9fafb', text_muted:'#9ca3af', heading:'#ffffff', navbar_bg_dark:'rgba(17,24,39,0.95)', navbar_bg_light:'#f9fafb', navbar_blur:'off', navbar_border:'rgba(107,114,128,0.25)', heading_light:'#111827', text_light:'#1f2937', text_muted_light:'#4b5563', bg_light:'#f9fafb' } },
  // ── لوحة الألوان المعتمدة للعلامة التجارية: Deep Teal + Emerald + Accent Gold + White ──
  { name: 'التيل العميق (تركواز)', emoji: '🏷️', colors: {
    primary:'#14b8a6', primary_dark:'#0f766e', accent:'#D4AF37',
    bg_dark:'#052e33', bg_card:'#0b4248', text:'#e6f7f5', text_muted:'#7fb8b1', heading:'#ffffff',
    navbar_bg_dark:'rgba(5,46,51,0.92)', navbar_bg_light:'rgba(255,255,255,0.98)', navbar_blur:'on',
    navbar_border:'rgba(20,184,166,0.35)', heading_light:'#052e33', text_light:'#0f172a',
    text_muted_light:'#475569', bg_light:'#f0fbfa', bg_card_light:'#ffffff', border_light:'rgba(20,184,166,0.25)', panel_light:'#ffffff', footer_bg_light:'#e6f7f5', event_nav_bg_light:'#ffffff', option_bg_light:'#ffffff',
    btn_primary_bg:'#0f766e', btn_primary_bg2:'#0d9488', btn_primary_hover:'#0f766e',
    btn_outline_color:'#0f766e', btn_outline_hover:'#0f766e', link_hover:'#0f766e',
    gradient_text_from:'#2dd4bf', gradient_text_to:'#D4AF37', gradient_text_enabled:'0',
    section_tickets_bg:'#04282d', section_tickets_bg_light:'#ffffff',
    section_agenda_bg:'rgba(20,184,166,0.06)', section_video_bg:'rgba(20,184,166,0.05)',
    section_faq_bg:'rgba(20,184,166,0.05)', section_sponsors_bg:'rgba(212,175,55,0.06)',
  } },
  { name: 'الزمردي الفاخر', emoji: '💎', colors: { primary:'#10b981', primary_dark:'#047857', accent:'#D4AF37', bg_dark:'#04140e', bg_card:'#0a2419', text:'#d1fae5', text_muted:'#6ee7b7', heading:'#ffffff', navbar_bg_dark:'rgba(4,20,14,0.92)', navbar_bg_light:'rgba(255,255,255,0.98)', navbar_blur:'on', navbar_border:'rgba(16,185,129,0.35)', heading_light:'#022c22', text_light:'#0f172a', text_muted_light:'#475569', bg_light:'#f0fdf9', btn_primary_hover:'#047857', btn_outline_hover:'#047857', link_hover:'#047857', gradient_text_enabled:'0' } },
  { name: 'الأسود الذهبي', emoji: '🖤', colors: { primary:'#D4AF37', primary_dark:'#b8962e', accent:'#e5e7eb', bg_dark:'#0b0b0d', bg_card:'#17171b', text:'#f5efe0', text_muted:'#9ca3af', heading:'#ffffff', navbar_bg_dark:'rgba(11,11,13,0.92)', navbar_bg_light:'#ffffff', navbar_blur:'off', navbar_border:'rgba(212,175,55,0.4)', heading_light:'#111111', text_light:'#111827', text_muted_light:'#4b5563', bg_light:'#fbfaf6', gradient_text_enabled:'0' } },
];

const DARK_FIELDS: { key: keyof ThemeColors; label: string }[] = [
  { key: 'primary', label: 'اللون الرئيسي' },
  { key: 'primary_dark', label: 'الرئيسي (hover)' },
  { key: 'accent', label: 'لون التمييز' },
  { key: 'bg_dark', label: 'خلفية الصفحة' },
  { key: 'bg_card', label: 'خلفية البطاقات' },
  { key: 'heading', label: 'لون العناوين' },
  { key: 'text', label: 'لون النص' },
  { key: 'text_muted', label: 'النص الخافت' },
  { key: 'navbar_bg_dark', label: 'خلفية الناف (ليلي)' },
  { key: 'navbar_border', label: 'حدود الناف بار' },
  // ── ألوان التحويم (hover) ──
  { key: 'btn_primary_hover', label: 'الزر الرئيسي عند التحويم' },
  { key: 'btn_outline_hover', label: 'الزر الثانوي عند التحويم' },
  { key: 'link_hover', label: 'الروابط عند التحويم' },
];

const LIGHT_FIELDS: { key: keyof ThemeColors; label: string }[] = [
  { key: 'bg_light', label: 'خلفية الصفحة' },
  { key: 'heading_light', label: 'لون العناوين' },
  { key: 'text_light', label: 'لون النص' },
  { key: 'text_muted_light', label: 'النص الخافت' },
  { key: 'bg_card_light', label: 'خلفية البطاقات' },
  { key: 'border_light', label: 'لون الحدود' },
  { key: 'panel_light', label: 'خلفية الحقول' },
  { key: 'footer_bg_light', label: 'خلفية الفوتر' },
  { key: 'event_nav_bg_light', label: 'شريط التنقل العلوي' },
  { key: 'navbar_bg_light', label: 'خلفية الناف (نهاري)' },
  { key: 'option_bg_light', label: 'خيارات القوائم المنسدلة' },
];

const SECTION_FIELDS: { key: keyof ThemeColors; label: string }[] = [
  { key: 'section_hero_bg', label: 'الـ Hero' },
  { key: 'section_stats_bg', label: 'الإحصائيات' },
  { key: 'section_about_bg', label: 'عن الفعالية' },
  { key: 'section_agenda_bg', label: 'البرنامج' },
  { key: 'section_speakers_bg', label: 'المتحدثون' },
  { key: 'section_video_bg', label: 'الفيديو التعريفي' },
  { key: 'section_venue_bg', label: 'مكان الحدث' },
  { key: 'section_faq_bg', label: 'الأسئلة الشائعة' },
  { key: 'section_sponsors_bg', label: 'الشركاء والرعاة' },
  { key: 'section_register_bg', label: 'التسجيل' },
  { key: 'section_tickets_bg', label: 'قسم التذاكر (ليلي)' },
  { key: 'section_tickets_bg_light', label: 'قسم التذاكر (نهاري)' },
];

const FS_FIELDS: { key: keyof ThemeColors; label: string; min: number; max: number }[] = [
  { key: 'fs_hero', label: 'العنوان الرئيسي الضخم (S3)', min: 24, max: 140 },
  { key: 'fs_hero_sub', label: 'اسم الحدث في الـ Hero', min: 14, max: 60 },
  { key: 'fs_section', label: 'عناوين الأقسام', min: 14, max: 60 },
  { key: 'fs_card_title', label: 'عناوين البطاقات', min: 12, max: 40 },
  { key: 'fs_body', label: 'النص العام', min: 10, max: 30 },
  { key: 'fs_small', label: 'النصوص الصغيرة', min: 8, max: 24 },
  { key: 'fs_nav', label: 'روابط شريط التنقل', min: 8, max: 24 },
];

const LOGO_FIELDS: { key: keyof ThemeColors; label: string; min: number; max: number }[] = [
  { key: 'logo_navbar_height', label: 'ارتفاع الشعار في الناف (px)', min: 24, max: 140 },
  { key: 'logo_hero_height', label: 'ارتفاع الشعار في الـ Hero (px)', min: 40, max: 300 },
  { key: 'logo_padding', label: 'الحشوة حول الشعار (px)', min: 0, max: 40 },
  { key: 'logo_radius', label: 'استدارة زوايا الشعار (px)', min: 0, max: 40 },
];

// ── حقول الأزرار والتدرجات (Gradient) ──
const BUTTON_FIELDS: { key: keyof ThemeColors; label: string }[] = [
  { key: 'btn_primary_bg', label: 'خلفية الزر الرئيسي (بداية التدرج)' },
  { key: 'btn_primary_bg2', label: 'خلفية الزر الرئيسي (نهاية التدرج)' },
  { key: 'btn_primary_color', label: 'لون نص الزر الرئيسي' },
  { key: 'btn_outline_color', label: 'نص/حدود الزر الثانوي' },
  { key: 'btn_primary_hover', label: 'الزر الرئيسي عند التحويم' },
  { key: 'btn_outline_hover', label: 'الزر الثانوي عند التحويم' },
  { key: 'link_hover', label: 'الروابط عند التحويم' },
];

const GRADIENT_FIELDS: { key: keyof ThemeColors; label: string }[] = [
  { key: 'gradient_text_from', label: 'تدرج العناوين (من)' },
  { key: 'gradient_text_to', label: 'تدرج العناوين (إلى)' },
];

// بيانات كل سكشن — تُستخدم في تبويب «تخصيص الأقسام» (خلفية + تدرج + حشوات)
const SECTIONS_META: { key: string; label: string; bgKey: keyof ThemeColors; bg2Key: keyof ThemeColors; defPadTop: number; defPadBottom: number }[] = [
  { key: 'hero', label: 'الـ Hero', bgKey: 'section_hero_bg', bg2Key: 'section_hero_bg2', defPadTop: 128, defPadBottom: 80 },
  { key: 'stats', label: 'الإحصائيات', bgKey: 'section_stats_bg', bg2Key: 'section_stats_bg2', defPadTop: 80, defPadBottom: 80 },
  { key: 'about', label: 'عن الفعالية', bgKey: 'section_about_bg', bg2Key: 'section_about_bg2', defPadTop: 80, defPadBottom: 80 },
  { key: 'agenda', label: 'البرنامج', bgKey: 'section_agenda_bg', bg2Key: 'section_agenda_bg2', defPadTop: 80, defPadBottom: 80 },
  { key: 'speakers', label: 'المتحدثون', bgKey: 'section_speakers_bg', bg2Key: 'section_speakers_bg2', defPadTop: 80, defPadBottom: 80 },
  { key: 'video', label: 'الفيديو التعريفي', bgKey: 'section_video_bg', bg2Key: 'section_video_bg2', defPadTop: 80, defPadBottom: 80 },
  { key: 'venue', label: 'مكان الحدث', bgKey: 'section_venue_bg', bg2Key: 'section_venue_bg2', defPadTop: 80, defPadBottom: 80 },
  { key: 'faq', label: 'الأسئلة الشائعة', bgKey: 'section_faq_bg', bg2Key: 'section_faq_bg2', defPadTop: 80, defPadBottom: 80 },
  { key: 'sponsors', label: 'الشركاء والرعاة', bgKey: 'section_sponsors_bg', bg2Key: 'section_sponsors_bg2', defPadTop: 64, defPadBottom: 64 },
  { key: 'register', label: 'التسجيل', bgKey: 'section_register_bg', bg2Key: 'section_register_bg2', defPadTop: 80, defPadBottom: 80 },
  { key: 'tickets', label: 'التذاكر', bgKey: 'section_tickets_bg', bg2Key: 'section_tickets_bg2', defPadTop: 80, defPadBottom: 80 },
];

// ── الأقسام القابلة لِبناء الصفحة (ترتيب + إظهار + اتجاه) — ترتيب DOM الافتراضي ──
const BUILD_SECTIONS: { key: string; label: string; emoji: string }[] = [
  { key: 'hero',     label: 'الواجهة الرئيسية (Hero)', emoji: '🚀' },
  { key: 'video',    label: 'الفيديو التعريفي',        emoji: '🎬' },
  { key: 'stats',    label: 'الإحصائيات',              emoji: '📊' },
  { key: 'about',    label: 'عن الفعالية',             emoji: 'ℹ️' },
  { key: 'agenda',   label: 'البرنامج',                emoji: '🗓️' },
  { key: 'speakers', label: 'المتحدثون',               emoji: '🎙️' },
  { key: 'venue',    label: 'مكان الحدث',              emoji: '📍' },
  { key: 'tickets',  label: 'التذاكر',                 emoji: '🎫' },
  { key: 'sponsors', label: 'الشركاء والرعاة',         emoji: '🤝' },
  { key: 'register', label: 'التسجيل',                 emoji: '📝' },
  { key: 'faq',      label: 'الأسئلة الشائعة',         emoji: '❓' },
];
const DEFAULT_SEC_ORDER = BUILD_SECTIONS.map(s => s.key);

function ColorPicker({ value, onChange, label }: { value: string; onChange: (v: string) => void; label: string }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10, background: 'rgba(255,255,255,0.04)', borderRadius: '0.6rem', padding: '0.65rem 0.85rem' }}>
      <div style={{ position: 'relative', flexShrink: 0 }}>
        <div style={{ width: 34, height: 34, borderRadius: '0.4rem', background: value || '#6C63FF', border: '2px solid rgba(255,255,255,0.15)', overflow: 'hidden', cursor: 'pointer' }}>
          <input type="color" value={value || '#6C63FF'} onChange={e => onChange(e.target.value)}
            style={{ opacity: 0, position: 'absolute', inset: 0, width: '100%', height: '100%', cursor: 'pointer', border: 'none', padding: 0 }} />
        </div>
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ color: 'white', fontWeight: 600, fontSize: '0.8rem' }}>{label}</div>
      </div>
      <input type="text" value={value || ''} onChange={e => onChange(e.target.value)}
        style={{ ...S.inp, width: 110, textAlign: 'center', fontSize: '0.72rem', padding: '0.25rem 0.35rem', direction: 'ltr', fontFamily: 'monospace' }} />
    </div>
  );
}

function SizeControl({ label, value, min, max, onChange }: { label: string; value: number; min: number; max: number; onChange: (v: number) => void }) {
  return (
    <div style={{ background: 'rgba(255,255,255,0.04)', borderRadius: '0.6rem', padding: '0.65rem 0.85rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
        <div style={{ color: 'white', fontWeight: 600, fontSize: '0.8rem' }}>{label}</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <input type="range" min={min} max={max} value={value} onChange={e => onChange(Number(e.target.value))}
            style={{ width: 120, accentColor: '#6C63FF' }} />
          <input type="number" min={min} max={max} value={value} onChange={e => onChange(Number(e.target.value))}
            style={{ ...S.inp, width: 62, textAlign: 'center', fontSize: '0.78rem', padding: '0.25rem 0.3rem', direction: 'ltr' }} />
          <span style={{ color: '#64748b', fontSize: '0.72rem' }}>px</span>
        </div>
      </div>
    </div>
  );
}

interface Props { eventId: number; eventSlug: string; token: string; currentPrimaryColor?: string; save: (fn: () => Promise<void>) => void; saving: boolean; }
export default function AdminThemeBuilder({ eventId, eventSlug, token, currentPrimaryColor, save, saving }: Props) {
  const [colors, setColors] = useState<ThemeColors>({ ...BASE_THEME, primary: currentPrimaryColor || BASE_THEME.primary || '#6C63FF' });
  const [loaded, setLoaded] = useState(false);
  const [tab, setTab] = useState<'dark' | 'light' | 'sections' | 'gradient' | 'fonts' | 'logo' | 'hero' | 'speakers' | 'blog' | 'footer' | 'layout' | 'preview'>('dark');
  const [secSel, setSecSel] = useState('hero');
  const [previewMode, setPreviewMode] = useState<'dark' | 'light'>('dark');
  const [previewSrc, setPreviewSrc] = useState('');
    const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const saveAllRef = useRef<(() => void) | null>(null);

  // ── المحرر المباشر داخل المعاينة (اضغط على أي عنصر وعدّله) ──
  // التعديلات تصل هنا من iframe المعاينة عبر postMessage وتُدمج عند الحفظ فقط،
  // حتى لا يُعاد تحميل المعاينة أثناء الكتابة داخل صندوق المحرر.
  const [editDirectly, setEditDirectly] = useState(false);
  const [directColors, setDirectColors] = useState<Record<string, string | number>>({});
  const [directText, setDirectText] = useState<Record<string, string>>({});
  const [directDir, setDirectDir] = useState<'rtl' | 'ltr'>('rtl');
  // سجل الحفظ والتراجع — نسخ الإعدادات السابقة مع التاريخ والحساب
  const [history, setHistory] = useState<any[]>([]);
  // ── بناء الصفحة: ترتيب الأقسام + إظهارها + اتجاه كل قسم ──
  const [secOrder, setSecOrder] = useState<string[]>(DEFAULT_SEC_ORDER);
  const [secVisible, setSecVisible] = useState<Record<string, boolean>>({});
  const [secDirs, setSecDirs] = useState<Record<string, 'rtl' | 'ltr'>>({});

  useEffect(() => {
    const onMsg = (ev: MessageEvent) => {
      const m = ev.data;
      if (!m || typeof m !== 'object' || m.source !== 'event-theme-editor') return;
      if (m.colors && typeof m.colors === 'object') {
        setDirectColors(prev => ({ ...prev, ...m.colors }));
      }
      if (m.text && typeof m.text === 'object') setDirectText(prev => ({ ...prev, ...m.text }));
      if (m.direction === 'rtl' || m.direction === 'ltr') setDirectDir(m.direction);
            if (m.mode === 'light' || m.mode === 'dark') setPreviewMode(m.mode);
      // زر "💾 حفظ التعديلات" داخل المعاينة → استدعاء الخزن الموحد للوحة الأدمن
      if (m.saveDirect === true) { saveAllRef.current?.(); }
    };
    window.addEventListener('message', onMsg);
    return () => window.removeEventListener('message', onMsg);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Load current saved theme from the event
  useEffect(() => {
    if (!token || !eventSlug) return;
    fetch(`${API_BASE}/api/events/${eventSlug}`, { headers: { Authorization: `Bearer ${token}` } })
      .then(r => r.json()).then(d => {
        if (d.data?.site_config) {
          try {
            const sc = JSON.parse(d.data.site_config);
            if (sc.theme_colors) setColors(prev => ({ ...prev, ...sc.theme_colors }));
            else if (d.data.primary_color) setColors(prev => ({ ...prev, primary: d.data.primary_color }));
            if (Array.isArray(sc.save_history)) setHistory(sc.save_history);
            if (Array.isArray(sc.section_order) && sc.section_order.length > 0) setSecOrder(sc.section_order);
            if (sc.section_visible && typeof sc.section_visible === 'object') setSecVisible(sc.section_visible);
            if (sc.section_dir && typeof sc.section_dir === 'object') setSecDirs(sc.section_dir);
          } catch {}
        } else if (d.data?.primary_color) setColors(prev => ({ ...prev, primary: d.data.primary_color }));
        setLoaded(true);
      }).catch(() => setLoaded(true));
  }, [eventSlug, token]);

  const setValue = (k: keyof ThemeColors, v: string | number) => setColors(c => ({ ...c, [k]: v }));

  // Real preview: the actual event page reads ?theme_preview & ?theme_mode
  const buildPreviewUrl = (mode: 'dark' | 'light') => {
    const params = new URLSearchParams();
    // دمج الألوان من لوحة الثيم + التعديلات المباشرة داخل المعاينة
    const merged = { ...colors, ...directColors };
    params.set('theme_preview', JSON.stringify(merged));
    params.set('theme_mode', mode);
    if (directText && Object.keys(directText).length > 0) params.set('theme_text', JSON.stringify(directText));
    if (directDir && directDir !== 'rtl') params.set('theme_dir', directDir);
    if (editDirectly) params.set('edit', '1');
    // بناء الصفحة: الترتيب + الإظهار + اتجاه كل قسم
    if (secOrder && secOrder.length > 0) params.set('theme_order', JSON.stringify(secOrder));
    if (secVisible && Object.keys(secVisible).length > 0) params.set('theme_show', JSON.stringify(secVisible));
    if (secDirs && Object.keys(secDirs).length > 0) params.set('theme_dirs', JSON.stringify(secDirs));
    return `/${eventSlug}?${params.toString()}`;
  };

  // Debounced refresh of the live preview while editing (typing/dragging)
  useEffect(() => {
    if (tab !== 'preview' || !eventSlug) return;
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => setPreviewSrc(buildPreviewUrl(previewMode)), 450);
    return () => { if (debounceRef.current) clearTimeout(debounceRef.current); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [colors, tab, previewMode, editDirectly, eventSlug, secOrder, secVisible, secDirs]);

  const saveAll = () => save(async () => {
    const headers = { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` };
    const eventRes = await fetch(`${API_BASE}/api/events/${eventSlug}`, { headers });
    const eventData = await eventRes.json();
    let sc: any = {};
    if (eventData.data?.site_config) { try { sc = JSON.parse(eventData.data.site_config); } catch {} }
    // ── سجل الحفظ: احفظ نسخة الإعدادات الحالية (قبل هذه الحفظة) مع التاريخ والحساب ──
    const savedBy = (() => {
      try {
        const u = typeof window !== 'undefined' ? JSON.parse(localStorage.getItem('admin_user') || 'null') : null;
        return (u?.name || u?.email || 'Admin');
      } catch { return 'Admin'; }
    })();
    const hist = Array.isArray(sc.save_history) ? sc.save_history : [];
    hist.push({
      id: Date.now(),
      saved_at: new Date().toISOString(),
      saved_by: savedBy,
      theme_colors: sc.theme_colors || {},
      editable_text: sc.editable_text || {},
      page_direction: sc.page_direction || 'rtl',
      section_order: Array.isArray(sc.section_order) ? sc.section_order : DEFAULT_SEC_ORDER,
      section_visible: sc.section_visible || {},
      section_dir: sc.section_dir || {},
    });
    if (hist.length > 20) hist.splice(0, hist.length - 20);
    sc.save_history = hist;
    // حفظ ألوان الثيم بما فيها التعديلات المباشرة + النصوص + الاتجاه
    sc.theme_colors = { ...colors, ...directColors };
    if (directText && Object.keys(directText).length > 0) {
      sc.editable_text = { ...(sc.editable_text || {}), ...directText };
    }
    if (directDir && directDir !== 'rtl') sc.page_direction = directDir;
    // بناء الصفحة: ترتيب الأقسام + الإظهار + الاتجاه (تُدمج وتُحبس في site_config)
    sc.section_order = Array.isArray(secOrder) && secOrder.length > 0 ? secOrder : DEFAULT_SEC_ORDER;
    sc.section_visible = { ...(secVisible || {}) };
    sc.section_dir = { ...(secDirs || {}) };
    const res = await fetch(`${API_BASE}/api/events/${eventId}`, {
      method: 'PUT', headers, body: JSON.stringify({ primary_color: colors.primary, site_config: sc }),
    });
        if (!res.ok) {
      const err = await res.json().catch(() => null);
      throw new Error(err?.error || 'فشل الحفظ');
    }
    setHistory(hist);
  });

  // استرجاع نسخة من السجل إلى لوحة التحرير (تُثبَّت بضغطة «حفظ الثيم»)
  const restoreFromHistory = (h: any) => {
    if (!h) return;
    if (h.theme_colors && typeof h.theme_colors === 'object') setColors(prev => ({ ...prev, ...h.theme_colors }));
    if (h.editable_text && typeof h.editable_text === 'object') setDirectText({ ...(h.editable_text as any) });
    setDirectDir(h.page_direction === 'ltr' ? 'ltr' : 'rtl');
    if (Array.isArray(h.section_order) && h.section_order.length > 0) setSecOrder(h.section_order);
    if (h.section_visible && typeof h.section_visible === 'object') setSecVisible(h.section_visible);
    if (h.section_dir && typeof h.section_dir === 'object') setSecDirs(h.section_dir);
    setTab('preview');
  };

  // حذف نسخة من السجل (يُحفظ فوراً في site_config)
  const deleteHistory = async (id: number) => {
    try {
      const headers = { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` };
      const eventRes = await fetch(`${API_BASE}/api/events/${eventSlug}`, { headers });
      const eventData = await eventRes.json();
      let sc: any = {};
      if (eventData.data?.site_config) { try { sc = JSON.parse(eventData.data.site_config); } catch {} }
      const h = (Array.isArray(sc.save_history) ? sc.save_history : []).filter((x: any) => x.id !== id);
      sc.save_history = h;
      setHistory(h);
      await fetch(`${API_BASE}/api/events/${eventId}`, {
        method: 'PUT', headers, body: JSON.stringify({ primary_color: sc.theme_colors?.primary || colors.primary, site_config: sc }),
      });
    } catch {}
  };

  // احرص on saveAll المحدّث عند كل رندر بحيث المستمع postMessage (مرفق مرة واحدة)
  // يستدعي آخر إصدار — مع الوثائق الألوان/الخطوط/المحاذاة الحية — ولا يتلف بالإغلاق.
  useEffect(() => { saveAllRef.current = saveAll; });

  const applyPreset = (p: ThemeColors) => setColors(prev => ({ ...BASE_THEME, ...prev, ...p }));
  const resetTheme = () => setColors({ ...BASE_THEME });

  // ── بناء الصفحة: أدوات الترتيب والإظهار والاتجاه ──
  const moveSection = (key: string, dir: -1 | 1) => {
    setSecOrder(prev => {
      const arr = prev.length ? [...prev] : [...DEFAULT_SEC_ORDER];
      const i = arr.indexOf(key);
      const j = i + dir;
      if (i < 0 || j < 0 || j >= arr.length) return prev;
      [arr[i], arr[j]] = [arr[j], arr[i]];
      return arr;
    });
  };
  const toggleSectionVisible = (key: string) =>
    setSecVisible(prev => ({ ...prev, [key]: prev[key] === false }));
  const toggleSectionDir = (key: string) =>
    setSecDirs(prev => ({ ...prev, [key]: (prev[key] || 'rtl') === 'rtl' ? 'ltr' : 'rtl' }));
  // زر مصغّر لأزرار بناء الصفحة (ترتيب / إظهار / اتجاه)
  const iconBtn = (disabled: boolean, color = '#94a3b8'): React.CSSProperties => ({
    width: 34, height: 34, borderRadius: '0.45rem', cursor: disabled ? 'not-allowed' : 'pointer',
    border: '1px solid rgba(255,255,255,0.12)', background: 'rgba(255,255,255,0.06)',
    color: disabled ? '#334155' : color, fontWeight: 700, fontSize: '0.82rem', lineHeight: 1, padding: 0,
  });

  if (!loaded) return <p style={{ color: '#94a3b8' }}>جار التحميل...</p>;

  const TABS: { key: typeof tab; label: string }[] = [
    { key: 'dark',    label: '🌙 الوضع الليلي' },
    { key: 'light',   label: '☀️ الوضع النهاري' },
    { key: 'sections',label: '🧱 القسام (سكشن سكشن)' },
    { key: 'gradient', label: '🎨 الأزرار والتدرجات' },
    { key: 'fonts',   label: '✍️ حجم الخطوط' },
    { key: 'logo',    label: '🖼️ الشعار' },
    { key: 'hero',    label: '🎬 خلفية الـ Hero' },
    { key: 'speakers',label: '🎙️ بطاقات المتحدثين' },
    { key: 'blog',    label: '📝 صفحة المدونات' },
    { key: 'footer',  label: '🦶 الفوتر' },
    { key: 'layout',  label: '🔀 بناء الصفحة' },
    { key: 'preview', label: '👁️ معاينة حية' },
  ];
const activeFields = tab === 'dark' ? DARK_FIELDS : tab === 'light' ? LIGHT_FIELDS : SECTION_FIELDS;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
        <div>
          <h1 style={{ fontSize: '1.4rem', fontWeight: 700, color: 'white', margin: 0 }}>🎨 الثيم والألوان</h1>
          <p style={{ color: '#64748b', fontSize: '0.82rem', marginTop: 4 }}>
            تحكم كامل بألوان الصفحة (ليلي/نهاري) · أحجام الخطوط · خلفيات الأقسام · أبعاد الشعار — مع معاينة حية حقيقية
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <button style={S.btn('#374151', true)} onClick={resetTheme} disabled={saving}>↺ إعادة الضبط</button>
          <button style={S.btn()} onClick={saveAll} disabled={saving}>
            {saving ? 'جاري الحفظ...' : '💾 حفظ الثيم'}
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        {TABS.map(t => (
          <button key={t.key} onClick={() => setTab(t.key)} style={{
            padding: '0.45rem 1rem', borderRadius: '0.5rem', cursor: 'pointer', fontWeight: 600, fontSize: '0.85rem', border: 'none',
            background: tab === t.key ? '#6C63FF' : 'rgba(255,255,255,0.07)', color: tab === t.key ? 'white' : '#94a3b8',
            transition: 'all 0.15s',
          }}>
            {t.label}
          </button>
        ))}
      </div>

      {/* Presets */}
      <div style={S.card}>
        <h3 style={{ color: 'white', fontWeight: 700, marginBottom: 12, fontSize: '0.95rem' }}>🎭 ثيمات جاهزة (كاملة — ليلي ونهاري)</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(145px, 1fr))', gap: 8 }}>
          {PRESETS.map((p, pi) => (
            <button key={p.name} onClick={() => applyPreset(p.colors)} style={{
              background: p.colors.bg_dark, border: `2px solid ${colors.primary === p.colors.primary ? (p.colors.primary || '#6C63FF') : 'rgba(255,255,255,0.08)'}`,
              borderRadius: '0.75rem', padding: '0.75rem', cursor: 'pointer', textAlign: 'right', transition: 'border-color 0.15s',
            }}
              onMouseEnter={e => (e.currentTarget.style.borderColor = p.colors.primary || '#6C63FF')}
              onMouseLeave={e => (e.currentTarget.style.borderColor = colors.primary === p.colors.primary ? (p.colors.primary || '#6C63FF') : 'rgba(255,255,255,0.08)')}>
              <div style={{ display: 'flex', gap: 4, marginBottom: 6 }}>
                {[p.colors.primary, p.colors.accent, p.colors.bg_card_light, p.colors.bg_dark].map((col, i) => (
                  <div key={i} style={{ width: 14, height: 14, borderRadius: '50%', background: col || '#333', flexShrink: 0 }} />
                ))}
              </div>
              <div style={{ color: p.colors.heading || '#fff', fontSize: '0.78rem', fontWeight: 600 }}>{p.emoji} {p.name}</div>
            </button>
          ))}
        </div>
      </div>

      {/* ── سجل الحفظ والتراجع ── */}
      <div style={S.card}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
          <h3 style={{ color: 'white', fontWeight: 700, marginBottom: 0, fontSize: '0.95rem' }}>🕘 سجل الحفظ والتراجع</h3>
          <span style={{ color: '#64748b', fontSize: '0.75rem' }}>{history.length}/20 نسخة</span>
        </div>
        <p style={{ color: '#64748b', fontSize: '0.78rem', margin: '6px 0 12px', lineHeight: 1.7 }}>
          عند كل «💾 حفظ الثيم» تُحفظ نسخة تلقائية من الإعدادات السابقة مع <strong style={{ color: '#94a3b8' }}>التاريخ</strong> و<strong style={{ color: '#94a3b8' }}>الحساب</strong> الذي حفظها.
          اضغط «↩ استرجاع» لتحميل أي نسخة في لوحة التحرير، ثم اضغط «💾 حفظ الثيم» لتثبيتها على الموقع.
        </p>
        {history.length === 0 ? (
          <p style={{ color: '#475569', fontSize: '0.8rem', margin: 0 }}>
            لا توجد نسخ بعد — احفظ الثيم مرة واحدة لبدء السجل.
          </p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {history.slice().reverse().map(h => (
              <div key={h.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '0.5rem', padding: '0.5rem 0.75rem' }}>
                <div>
                  <div style={{ color: '#cbd5e1', fontSize: '0.8rem', fontWeight: 600 }}>
                    🗓 {new Date(h.saved_at).toLocaleString('ar-SY')}
                  </div>
                  <div style={{ color: '#64748b', fontSize: '0.72rem', marginTop: 2 }}>
                    👤 {h.saved_by || 'Admin'} · نسخة قبل آخر حفظ
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 6 }}>
                  <button
                    style={{ background: '#374151', color: 'white', border: 'none', borderRadius: '0.4rem', padding: '0.35rem 0.75rem', cursor: 'pointer', fontSize: '0.8rem', fontWeight: 600 }}
                    onClick={() => restoreFromHistory(h)}>↩ استرجاع</button>
                  <button
                    style={{ background: 'transparent', color: '#ef4444', border: '1px solid #ef444455', borderRadius: '0.4rem', padding: '0.35rem 0.6rem', cursor: 'pointer', fontSize: '0.78rem' }}
                    onClick={() => deleteHistory(h.id)}>🗑</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ── Colors tabs (dark / light) ── */}
      {(tab === 'dark' || tab === 'light') && (
        <div style={S.card}>
          <h3 style={{ color: 'white', fontWeight: 700, marginBottom: 12, fontSize: '0.95rem' }}>
            {tab === 'dark' ? '🌙 ألوان الوضع الليلي' : '☀️ ألوان الوضع النهاري'}
          </h3>
          {tab === 'light' && (
            <p style={{ color: '#64748b', fontSize: '0.78rem', marginBottom: 12 }}>
              هذه الألوان تتطبق تلقائياً فقط عندما يبدل الزائر الثيم إلى النهاري — لا تؤثر على الوضع الليلي.
            </p>
          )}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 10 }}>
            {activeFields.map(({ key, label }) => (
              <ColorPicker key={key as string} label={label} value={(colors[key] as string) || ''} onChange={v => setValue(key, v)} />
            ))}
          </div>
        </div>
      )}

      {/* ── Sections tab — كل سكشن على حدة (خلفية + تدرج + حشوات precise) ── */}
      {tab === 'sections' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={S.card}>
            <h3 style={{ color: 'white', fontWeight: 700, marginBottom: 4, fontSize: '0.95rem' }}>🧱 تخصيص الأقسام (سكشن سكشن)</h3>
            <p style={{ color: '#64748b', fontSize: '0.78rem', marginBottom: 12 }}>
              اختر القسم ثم عدّل خلفيته (لون أو تدرّج) وحرّكه باتجاهاته الأربعة بدقة بالبكسل (الحشوة padding العلوية / السفلية / اليمنى / اليسرى).
            </p>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 12 }}>
              {SECTIONS_META.map(s => (
                <button key={s.key} onClick={() => setSecSel(s.key)} style={{
                  padding: '0.35rem 0.75rem', borderRadius: '0.45rem', cursor: 'pointer', fontSize: '0.78rem', fontWeight: 600, border: 'none',
                  background: secSel === s.key ? '#6C63FF' : 'rgba(255,255,255,0.07)', color: secSel === s.key ? 'white' : '#94a3b8',
                }}>
                  {s.label}
                </button>
              ))}
            </div>
            {(() => {
              const s = SECTIONS_META.find(x => x.key === secSel) || SECTIONS_META[0];
              return (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10, background: 'rgba(255,255,255,0.03)', borderRadius: '0.7rem', padding: 12 }}>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 10 }}>
                    <ColorPicker label={`خلفية قسم «${s.label}»`} value={(colors[s.bgKey] as string) || ''} onChange={v => setValue(s.bgKey, v)} />
                    <ColorPicker label={`لون نهاية التدرج (اختياري — يتجاهل لو أُفرغ)`} value={(colors[s.bg2Key] as string) || ''} onChange={v => setValue(s.bg2Key, v)} />
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 10 }}>
                    <SizeControl label="الحشوة العلوية (px)" min={0} max={220} value={(colors[`section_${s.key}_pad_top` as keyof ThemeColors] as number) ?? s.defPadTop} onChange={v => setValue(`section_${s.key}_pad_top` as keyof ThemeColors, v)} />
                    <SizeControl label="الحشوة السفلية (px)" min={0} max={220} value={(colors[`section_${s.key}_pad_bottom` as keyof ThemeColors] as number) ?? s.defPadBottom} onChange={v => setValue(`section_${s.key}_pad_bottom` as keyof ThemeColors, v)} />
                    <SizeControl label="الحشوة اليمنى (px)" min={0} max={160} value={(colors[`section_${s.key}_pad_right` as keyof ThemeColors] as number) ?? 24} onChange={v => setValue(`section_${s.key}_pad_right` as keyof ThemeColors, v)} />
                    <SizeControl label="الحشوة اليسرى (px)" min={0} max={160} value={(colors[`section_${s.key}_pad_left` as keyof ThemeColors] as number) ?? 24} onChange={v => setValue(`section_${s.key}_pad_left` as keyof ThemeColors, v)} />
                  </div>
                  <div style={{ fontSize: '0.72rem', color: '#64748b' }}>
                    💡 يمكنك أيضاً الضغط على أي قسم داخل «👁️ المعاينة الحية» مع تفعيل «✏️ التعديل المباشر» وتعديل الحشوات والألوان والاتجاهات مباشرةً على الصفحة نفسها.
                  </div>
                </div>
              );
            })()}
          </div>
          <div style={S.card}>
            <h3 style={{ color: 'white', fontWeight: 700, marginBottom: 12, fontSize: '0.95rem' }}>جميع خلفيات الأقسام (نظرة عامة)</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 10 }}>
              {SECTION_FIELDS.map(({ key, label }) => (
                <ColorPicker key={key as string} label={label} value={(colors[key] as string) || ''} onChange={v => setValue(key, v)} />
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ── Buttons & Gradients tab ── */}
      {tab === 'gradient' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={S.card}>
            <h3 style={{ color: 'white', fontWeight: 700, marginBottom: 4, fontSize: '0.95rem' }}>🎨 الأزرار (تدرج + hover + استدارة)</h3>
            <p style={{ color: '#64748b', fontSize: '0.78rem', marginBottom: 12 }}>
              تحكم كامل بتدرج خلفية الأزرار الرئيسية (من ← إلى + الزاوية) ولون كل زر عند التحويم (hover) ولون الروابط عند التحويم.
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 12 }}>
              {BUTTON_FIELDS.map(({ key, label }) => (
                <ColorPicker key={key as string} label={label} value={(colors[key] as string) || ''} onChange={v => setValue(key, v)} />
              ))}
            </div>
            <SizeControl label="زاوية التدرج (deg)" min={0} max={360} value={(colors.btn_gradient_angle as number) ?? 135} onChange={v => setValue('btn_gradient_angle', v)} />
            <div style={{ marginTop: 10 }}>
              <SizeControl label="استدارة زوايا الأزرار (px)" min={0} max={40} value={(colors.btn_radius as number) ?? 8} onChange={v => setValue('btn_radius', v)} />
            </div>
          </div>
          <div style={S.card}>
            <h3 style={{ color: 'white', fontWeight: 700, marginBottom: 4, fontSize: '0.95rem' }}>🌈 تدرج العناوين (Gradient Text)</h3>
            <p style={{ color: '#64748b', fontSize: '0.78rem', marginBottom: 12 }}>
              الثيمات الجاهزة للعلامة التجارية «بدون تدرج نصوص». يمكنك تفعيل تدرج عناوين الصفحة أو إيقافه وتخصيص لونيه.
            </p>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12, flexWrap: 'wrap' }}>
              {(['1', '0'] as const).map(v => (
                <button key={v} onClick={() => setValue('gradient_text_enabled', v)} style={{
                  padding: '0.4rem 1rem', borderRadius: '0.45rem', cursor: 'pointer', fontWeight: 600, fontSize: '0.8rem', border: 'none',
                  background: String(colors.gradient_text_enabled ?? '1') === v ? '#6C63FF' : 'rgba(255,255,255,0.07)',
                  color: String(colors.gradient_text_enabled ?? '1') === v ? 'white' : '#94a3b8',
                }}>
                  {v === '1' ? '✅ تدرج مفعّل' : '🚫 بدون تدرج (لون ثابت)'}
                </button>
              ))}
            </div>
            {String(colors.gradient_text_enabled ?? '1') === '1' && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 10 }}>
                {GRADIENT_FIELDS.map(({ key, label }) => (
                  <ColorPicker key={key as string} label={label} value={(colors[key] as string) || ''} onChange={v => setValue(key, v)} />
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── Fonts tab ── */}
      {tab === 'fonts' && (
        <div style={S.card}>
          <h3 style={{ color: 'white', fontWeight: 700, marginBottom: 4, fontSize: '0.95rem' }}>✍️ أحجام الخطوط</h3>
          <p style={{ color: '#64748b', fontSize: '0.78rem', marginBottom: 12 }}>
            تتحكم هذه الأبعاد بجميع الخطوط الرئيسية في صفحة الحدث (العناوين، النصوص، أزرار التنقل).
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {FS_FIELDS.map(f => (
              <SizeControl key={f.key as string} label={f.label} min={f.min} max={f.max}
                value={(colors[f.key] as number) ?? 16} onChange={v => setValue(f.key, v)} />
            ))}
          </div>
        </div>
      )}
{/* ── Logo tab ── */}
      {tab === 'logo' && (
        <div style={S.card}>
          <h3 style={{ color: 'white', fontWeight: 700, marginBottom: 4, fontSize: '0.95rem' }}>🖼️ تحكم الشعار</h3>
          <p style={{ color: '#64748b', fontSize: '0.78rem', marginBottom: 12 }}>
            أبعاد الشعار في الناف بار والـ Hero، مع خلفيته وحشوته في الوضع الليلي. (الشعار نفسه يُرفع من تبويب «محتوى الصفحة»)
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 14 }}>
            {LOGO_FIELDS.map(f => (
              <SizeControl key={f.key as string} label={f.label} min={f.min} max={f.max}
                value={(colors[f.key] as number) ?? 0} onChange={v => setValue(f.key, v)} />
            ))}
          </div>
          <div style={{ maxWidth: 420 }}>
            <ColorPicker label="خلفية الشعار في الناف (ليلي)" value={(colors.logo_bg || 'rgba(255,255,255,0.95)')} onChange={v => setValue('logo_bg', v)} />
          </div>
        </div>
      )}

      {/* ── Speakers cards tab ── */}
      {tab === 'speakers' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={S.card}>
            <h3 style={{ color: 'white', fontWeight: 700, marginBottom: 4, fontSize: '0.95rem' }}>🎙️ تخصيص بطاقات المتحدثين</h3>
            <p style={{ color: '#64748b', fontSize: '0.78rem', marginBottom: 12 }}>
              تحكم كامل بشكل بطاقة المتحدث: حجم الصورة وشكلها، الاتجاه، عدد الأعمدة، توازن الارتفاع، إزاحة كل نص بالبكسل، ومعالجة غياب المنصب/الشركة.
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 12 }}>
              <SizeControl label="عرض الصورة (px)" min={40} max={220} value={(colors.spk_photo_w as number) ?? 80} onChange={v => setValue('spk_photo_w', v)} />
              <SizeControl label="ارتفاع الصورة (px)" min={40} max={220} value={(colors.spk_photo_h as number) ?? 80} onChange={v => setValue('spk_photo_h', v)} />
              <SizeControl label="استدارة الصورة (px) — 0 = مربع" min={0} max={120} value={(colors.spk_photo_radius as number) ?? 16} onChange={v => setValue('spk_photo_radius', v)} />
              <SizeControl label="عدد الأعمدة (شاشة كبيرة)" min={2} max={6} value={(colors.spk_cols as number) ?? 4} onChange={v => setValue('spk_cols', v)} />
              <SizeControl label="المسافة بين البطاقات (px)" min={0} max={80} value={(colors.spk_gap as number) ?? 24} onChange={v => setValue('spk_gap', v)} />
              <SizeControl label="المسافة تحت الصورة (px)" min={0} max={80} value={(colors.spk_photo_mb as number) ?? 16} onChange={v => setValue('spk_photo_mb', v)} />
              <SizeControl label="إزاحة اسم المتحدث (px)" min={-30} max={60} value={(colors.spk_name_mt as number) ?? 4} onChange={v => setValue('spk_name_mt', v)} />
              <SizeControl label="إزاحة المنصب (px)" min={-30} max={60} value={(colors.spk_role_mt as number) ?? 6} onChange={v => setValue('spk_role_mt', v)} />
              <SizeControl label="إزاحة الشركة (px)" min={-30} max={60} value={(colors.spk_company_mt as number) ?? 4} onChange={v => setValue('spk_company_mt', v)} />
            </div>
          </div>

          <div style={S.card}>
            <h3 style={{ color: 'white', fontWeight: 700, marginBottom: 12, fontSize: '0.95rem' }}>شكل الصورة</h3>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {[['circle','⭕ دائرة'],['rounded','🔲 مستديرة'],['square','⬜ مربع']].map(([val, lab]) => (
                <button key={val} onClick={() => setValue('spk_photo_shape', val)} style={{
                  padding: '0.4rem 1rem', borderRadius: '0.45rem', cursor: 'pointer', fontWeight: 600, fontSize: '0.8rem', border: 'none',
                  background: (colors.spk_photo_shape || 'circle') === val ? '#6C63FF' : 'rgba(255,255,255,0.07)',
                  color: (colors.spk_photo_shape || 'circle') === val ? 'white' : '#94a3b8',
                }}>{lab}</button>
              ))}
            </div>
          </div>

          <div style={S.card}>
            <h3 style={{ color: 'white', fontWeight: 700, marginBottom: 12, fontSize: '0.95rem' }}>الاتجاه والتوازن</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div>
                <div style={S.label}>اتجاه محتوى البطاقة</div>
                <div style={{ display: 'flex', gap: 8 }}>
                  {[['center','⏺ توسيط'],['right','⬅ يمين'],['left','➡ يسار']].map(([val, lab]) => (
                    <button key={val} onClick={() => setValue('spk_align', val)} style={{
                      padding: '0.4rem 1rem', borderRadius: '0.45rem', cursor: 'pointer', fontWeight: 600, fontSize: '0.8rem', border: 'none',
                      background: (colors.spk_align || 'center') === val ? '#6C63FF' : 'rgba(255,255,255,0.07)',
                      color: (colors.spk_align || 'center') === val ? 'white' : '#94a3b8',
                    }}>{lab}</button>
                  ))}
                </div>
              </div>
              <div>
                <div style={S.label}>توازن ارتفاع البطاقات</div>
                <div style={{ display: 'flex', gap: 8 }}>
                  {[['1','✅ متساوية الارتفاع'],['0','❌ تلقائي']].map(([val, lab]) => (
                    <button key={val} onClick={() => setValue('spk_equal_h', +val)} style={{
                      padding: '0.4rem 1rem', borderRadius: '0.45rem', cursor: 'pointer', fontWeight: 600, fontSize: '0.8rem', border: 'none',
                      background: String(colors.spk_equal_h ?? 1) === val ? '#6C63FF' : 'rgba(255,255,255,0.07)',
                      color: String(colors.spk_equal_h ?? 1) === val ? 'white' : '#94a3b8',
                    }}>{lab}</button>
                  ))}
                </div>
              </div>
              <div>
                <div style={S.label}>معالجة غياب المنصب (role)</div>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {[['show','👁 إخفاء إن لم يوجد'],['force','📝 إظهار دائماً (بدون منصب)'],['mute','🚫 إخفاء دائماً']].map(([val, lab]) => (
                    <button key={val} onClick={() => setValue('spk_role_mode', val)} style={{
                      padding: '0.4rem 1rem', borderRadius: '0.45rem', cursor: 'pointer', fontWeight: 600, fontSize: '0.8rem', border: 'none',
                      background: (colors.spk_role_mode || 'show') === val ? '#6C63FF' : 'rgba(255,255,255,0.07)',
                      color: (colors.spk_role_mode || 'show') === val ? 'white' : '#94a3b8',
                    }}>{lab}</button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Blog page tab ── */}
      {tab === 'blog' && (
        <div style={S.card}>
          <h3 style={{ color: 'white', fontWeight: 700, marginBottom: 4, fontSize: '0.95rem' }}>📝 تخصيص صفحة المدونات</h3>
          <p style={{ color: '#64748b', fontSize: '0.78rem', marginBottom: 12, lineHeight: 1.7 }}>
            تحكّم كامل بشكل صفحة المدونات والأخبار: عرض الصفحة، حجم العنوان، حشوة رأس الصفحة، شكل البطاقات، وإزاحة كل نص بالبكسل.
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 12 }}>
            <SizeControl label="عرض الصفحة (px)" min={640} max={1440} value={(colors.blg_max_width as number) ?? 1100} onChange={v => setValue('blg_max_width', v)} />
            <SizeControl label="حجم عنوان الصفحة (px)" min={16} max={80} value={(colors.blg_title_fs as number) ?? 32} onChange={v => setValue('blg_title_fs', v)} />
            <SizeControl label="حشوة رأس الصفحة (px)" min={0} max={120} value={(colors.blg_header_pad as number) ?? 32} onChange={v => setValue('blg_header_pad', v)} />
            <SizeControl label="استدارة بطاقة المقال (px)" min={0} max={40} value={(colors.blg_card_radius as number) ?? 16} onChange={v => setValue('blg_card_radius', v)} />
            <SizeControl label="المسافة بين البطاقات (px)" min={0} max={80} value={(colors.blg_card_gap as number) ?? 20} onChange={v => setValue('blg_card_gap', v)} />
            <SizeControl label="إزاحة العنوان (px)" min={-20} max={60} value={(colors.blg_title_mt as number) ?? 12} onChange={v => setValue('blg_title_mt', v)} />
            <SizeControl label="إزاحة الوصف (px)" min={-20} max={60} value={(colors.blg_desc_mt as number) ?? 4} onChange={v => setValue('blg_desc_mt', v)} />
          </div>
        </div>
      )}

      {/* ── Footer tab ── */}
      {tab === 'footer' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={S.card}>
            <h3 style={{ color: 'white', fontWeight: 700, marginBottom: 4, fontSize: '0.95rem' }}>🦶 تخصيص الفوتر (أسفل الصفحة)</h3>
            <p style={{ color: '#64748b', fontSize: '0.78rem', marginBottom: 12, lineHeight: 1.7 }}>
              تحكم كامل بالفوتر: الحشوات الأربع بالبكسل، حجم النص، والمسافة بين الروابط.
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 12 }}>
              <SizeControl label="الحشوة العلوية (px)" min={0} max={120} value={(colors.ftr_pad_top as number) ?? 24} onChange={v => setValue('ftr_pad_top', v)} />
              <SizeControl label="الحشوة السفلية (px)" min={0} max={120} value={(colors.ftr_pad_bottom as number) ?? 24} onChange={v => setValue('ftr_pad_bottom', v)} />
              <SizeControl label="الحشوة اليمنى (px)" min={0} max={120} value={(colors.ftr_pad_right as number) ?? 24} onChange={v => setValue('ftr_pad_right', v)} />
              <SizeControl label="الحشوة اليسرى (px)" min={0} max={120} value={(colors.ftr_pad_left as number) ?? 24} onChange={v => setValue('ftr_pad_left', v)} />
              <SizeControl label="حجم نص الروابط (px)" min={10} max={30} value={(colors.ftr_text_size as number) ?? 13} onChange={v => setValue('ftr_text_size', v)} />
              <SizeControl label="المسافة بين الروابط (px)" min={0} max={80} value={(colors.ftr_gap as number) ?? 24} onChange={v => setValue('ftr_gap', v)} />
            </div>
          </div>
          <div style={S.card}>
            <h3 style={{ color: 'white', fontWeight: 700, marginBottom: 12, fontSize: '0.95rem' }}>🖼️ صورة الفوتر (شعار)</h3>
            <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
              {[['1','✅ إظهار الصورة'],['0','🚫 إخفاء']].map(([val, lab]) => (
                <button key={val} onClick={() => setValue('ftr_show_image', +val)} style={{
                  padding: '0.4rem 1rem', borderRadius: '0.45rem', cursor: 'pointer', fontWeight: 600, fontSize: '0.8rem', border: 'none',
                  background: String(colors.ftr_show_image ?? 0) === val ? '#6C63FF' : 'rgba(255,255,255,0.07)',
                  color: String(colors.ftr_show_image ?? 0) === val ? 'white' : '#94a3b8',
                }}>{lab}</button>
              ))}
            </div>
            {(colors.ftr_show_image ?? 0) === 1 && (
              <>
                <label style={S.label}>رابط الصورة (خارجي أو مرفوع)</label>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap', marginBottom: 12 }}>
                  <input value={(colors.ftr_image as string) || ''} onChange={e => setValue('ftr_image', e.target.value)} placeholder="https://.../logo.png أو /uploads/..." style={{ ...S.inp, maxWidth: 460 }} />
                  <HeroBgUploadBtn accept="image/*" label="📤 رفع صورة من الجهاز" uploadingLabel="جار الرفع..." maxMB={15} token={token} onUploaded={url => setValue('ftr_image', url)} />
                </div>
                {(colors.ftr_image as string) && (
                  <img src={colors.ftr_image as string} alt="footer" style={{ maxHeight: 80, borderRadius: 8, marginBottom: 12, display: 'block' }} />
                )}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 12 }}>
                  <SizeControl label="العرض (px)" min={20} max={400} value={(colors.ftr_image_w as number) ?? 120} onChange={v => setValue('ftr_image_w', v)} />
                  <SizeControl label="الارتفاع (px) — 0=تلقائي" min={0} max={400} value={(colors.ftr_image_h as number) ?? 0} onChange={v => setValue('ftr_image_h', v)} />
                  <SizeControl label="استدارة الصورة (px)" min={0} max={200} value={(colors.ftr_image_radius as number) ?? 12} onChange={v => setValue('ftr_image_radius', v)} />
                  <SizeControl label="المسافة تحت الصورة (px)" min={0} max={80} value={(colors.ftr_image_mb as number) ?? 12} onChange={v => setValue('ftr_image_mb', v)} />
                </div>
                <div style={{ marginTop: 12 }}>
                  <div style={S.label}>الاتجاه</div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    {[['center','⏺ توسيط'],['right','⬅ يمين'],['left','➡ يسار']].map(([val, lab]) => (
                      <button key={val} onClick={() => setValue('ftr_align', val)} style={{
                        padding: '0.4rem 1rem', borderRadius: '0.45rem', cursor: 'pointer', fontWeight: 600, fontSize: '0.8rem', border: 'none',
                        background: (colors.ftr_align || 'center') === val ? '#6C63FF' : 'rgba(255,255,255,0.07)',
                        color: (colors.ftr_align || 'center') === val ? 'white' : '#94a3b8',
                      }}>{lab}</button>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* ── Hero Background tab (image / video / youtube / external) ── */}
      {tab === 'hero' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <HeroBgEditor
            colors={colors as any}
            setValue={setValue}
            token={token}
          />
          <div style={S.card}>
            <h3 style={{ color: 'white', fontWeight: 700, marginBottom: 12, fontSize: '0.95rem' }}>🖼️ صورة داخل محتوى الـ Hero</h3>
            <p style={{ color: '#64748b', fontSize: '0.78rem', marginBottom: 12, lineHeight: 1.7 }}>
              ضع صورة داخل قسم الـ Hero (فوق العنوان أو تحته) مرفوعة من الجهاز أو برابط خارجي، وتحكّم بأبعادها وهوامشها بالبكسل.
            </p>
            <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
              {[['1','✅ إظهار الصورة'],['0','🚫 إخفاء']].map(([val, lab]) => (
                <button key={val} onClick={() => setValue('hero_img_show', +val)} style={{
                  padding: '0.4rem 1rem', borderRadius: '0.45rem', cursor: 'pointer', fontWeight: 600, fontSize: '0.8rem', border: 'none',
                  background: String(colors.hero_img_show ?? 0) === val ? '#6C63FF' : 'rgba(255,255,255,0.07)',
                  color: String(colors.hero_img_show ?? 0) === val ? 'white' : '#94a3b8',
                }}>{lab}</button>
              ))}
            </div>
            {(colors.hero_img_show ?? 0) === 1 && (
              <>
                <label style={S.label}>رابط الصورة (خارجي أو مرفوع)</label>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap', marginBottom: 12 }}>
                  <input value={(colors.hero_img_src as string) || ''} onChange={e => setValue('hero_img_src', e.target.value)} placeholder="https://.../image.png أو /uploads/..." style={{ ...S.inp, maxWidth: 460 }} />
                  <HeroBgUploadBtn accept="image/*" label="📤 رفع صورة من الجهاز" uploadingLabel="جار الرفع..." maxMB={15} token={token} onUploaded={url => setValue('hero_img_src', url)} />
                </div>
                {(colors.hero_img_src as string) && (
                  <img src={colors.hero_img_src as string} alt="hero content" style={{ maxHeight: 120, borderRadius: 8, marginBottom: 12, display: 'block' }} />
                )}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 12 }}>
                  <SizeControl label="العرض (px)" min={40} max={1200} value={(colors.hero_img_w as number) ?? 320} onChange={v => setValue('hero_img_w', v)} />
                  <SizeControl label="الارتفاع (px) — 0=تلقائي" min={0} max={800} value={(colors.hero_img_h as number) ?? 0} onChange={v => setValue('hero_img_h', v)} />
                  <SizeControl label="استدارة الصورة (px)" min={0} max={400} value={(colors.hero_img_radius as number) ?? 16} onChange={v => setValue('hero_img_radius', v)} />
                  <SizeControl label="إزاحة علوية (px)" min={-60} max={120} value={(colors.hero_img_mt as number) ?? 0} onChange={v => setValue('hero_img_mt', v)} />
                  <SizeControl label="إزاحة سفلية (px)" min={0} max={120} value={(colors.hero_img_mb as number) ?? 16} onChange={v => setValue('hero_img_mb', v)} />
                </div>
                <div style={{ marginTop: 12 }}>
                  <div style={S.label}>الموضع داخل الـ Hero</div>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    {[['below_badge','أسفل شريط الموقع'],['above_title','فوق العنوان'],['after_buttons','بعد الأزرار']].map(([val, lab]) => (
                      <button key={val} onClick={() => setValue('hero_img_pos', val)} style={{
                        padding: '0.4rem 1rem', borderRadius: '0.45rem', cursor: 'pointer', fontWeight: 600, fontSize: '0.8rem', border: 'none',
                        background: (colors.hero_img_pos || 'below_badge') === val ? '#6C63FF' : 'rgba(255,255,255,0.07)',
                        color: (colors.hero_img_pos || 'below_badge') === val ? 'white' : '#94a3b8',
                      }}>{lab}</button>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>
          <HeroSwapEditor colors={colors as any} setValue={setValue} token={token} />
        </div>
      )}

{/* ── Layout / Build page tab ── */}
      {tab === 'layout' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {/* ترتيب الأقسام + الإظهار + الاتجاه */}
          <div style={S.card}>
            <h3 style={{ color: 'white', fontWeight: 700, marginBottom: 4, fontSize: '0.95rem' }}>🔀 ترتيب الأقسام في الصفحة</h3>
            <p style={{ color: '#64748b', fontSize: '0.78rem', marginBottom: 12 }}>
              أعد ترتيب أقسام الموقع بالأسهم ↑↓، وأظهر/أخفِ أي قسم بزر العين 👁، وبدّل اتجاه محتوى أي قسم (RTL/LTR).
              كل التغييرات تنعكس فوراً في «👁️ المعاينة الحية» وتُحفظ نهائياً بضغط «💾 حفظ الثيم».
            </p>
            <div style={{ display: 'flex', gap: 8, marginBottom: 12, flexWrap: 'wrap' }}>
              <button onClick={() => setSecOrder(DEFAULT_SEC_ORDER)} style={S.btn('#1a2744', true)}>↺ إعادة الترتيب الافتراضي</button>
              <button onClick={() => setSecVisible({})} style={S.btn('#1a2744', true)}>👁️ إظهار جميع الأقسام</button>
              <button onClick={() => setSecDirs({})} style={S.btn('#1a2744', true)}>↔️ استرجاع الاتجاه الافتراضي</button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {secOrder.map((key, i) => {
                const meta = BUILD_SECTIONS.find(s => s.key === key);
                if (!meta) return null;
                const hidden = secVisible[key] === false;
                const isRtl = secDirs[key] !== 'ltr';
                return (
                  <div key={key} style={{
                    display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap',
                    background: hidden ? 'rgba(255,255,255,0.02)' : 'rgba(108,99,255,0.08)',
                    border: `1px solid ${hidden ? 'rgba(255,255,255,0.06)' : 'rgba(108,99,255,0.25)'}`,
                    borderRadius: '0.7rem', padding: '0.55rem 0.85rem', opacity: hidden ? 0.55 : 1,
                  }}>
                    <div style={{ minWidth: 26, fontWeight: 800, color: '#6C63FF', fontSize: '0.9rem' }}>{i + 1}</div>
                    <div style={{ flex: 1, minWidth: 170, display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ fontSize: '1.1rem' }}>{meta.emoji}</span>
                      <span style={{ color: 'white', fontWeight: 600, fontSize: '0.86rem' }}>{meta.label}</span>
                      {hidden && <span style={{ fontSize: '0.7rem', color: '#f87171' }}>مخفي</span>}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <button disabled={i === 0} onClick={() => moveSection(key, -1)} title="تحريك لأعلى"
                        style={iconBtn(i === 0)}>↑</button>
                      <button disabled={i === secOrder.length - 1} onClick={() => moveSection(key, 1)} title="تحريك لأسفل"
                        style={iconBtn(i === secOrder.length - 1)}>↓</button>
                      <button onClick={() => toggleSectionVisible(key)} title={hidden ? 'إظهار القسم' : 'إخفاء القسم'}
                        style={iconBtn(false, hidden ? '#f87171' : '#22c55e')}>{hidden ? '🚫' : '👁'}</button>
                      <button onClick={() => toggleSectionDir(key)} title="اتجاه المحتوى داخل القسم"
                        style={iconBtn(false, isRtl ? '#6C63FF' : '#22c55e')}>{isRtl ? '↔ RTL' : '↔ LTR'}</button>
                    </div>
                  </div>
                );
              })}
            </div>
            <div style={{ fontSize: '0.72rem', color: '#64748b', marginTop: 10 }}>
              💡 بعض الأقسام (مثل البرنامج/المتحدثين) تظهر فقط عندما يحتوي الحدث على بياناتها.
            </div>
          </div>
{/* ── أشكال العناصر (Figma-like) ── */}
          <div style={S.card}>
            <h3 style={{ color: 'white', fontWeight: 700, marginBottom: 4, fontSize: '0.95rem' }}>🪄 أشكال العناصر (تحكم مثل Figma)</h3>
            <p style={{ color: '#64748b', fontSize: '0.78rem', marginBottom: 12 }}>
              تحكم كامل باستدارة الزوايا، سمك الحدود، الحشوات، الظلال، والمحاذاة لكل نوع عنصر في الصفحة — تُطبق مباشرة على الموقع.
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: 10 }}>
              <SizeControl label="استدارة البطاقات (px)" min={0} max={48} value={(colors.card_radius as number) ?? 16} onChange={v => setValue('card_radius', v)} />
              <SizeControl label="سمك حدود البطاقات (px)" min={0} max={6} value={(colors.card_border_w as number) ?? 1} onChange={v => setValue('card_border_w', v)} />
              <SizeControl label="استدارة الشارات (px)" min={0} max={40} value={(colors.badge_radius as number) ?? 9999} onChange={v => setValue('badge_radius', v)} />
              <SizeControl label="حشوة الشارة أفقية (px)" min={0} max={40} value={(colors.badge_pad_x as number) ?? 0} onChange={v => setValue('badge_pad_x', v)} />
              <SizeControl label="حشوة الشارة عمودية (px)" min={0} max={30} value={(colors.badge_pad_y as number) ?? 0} onChange={v => setValue('badge_pad_y', v)} />
              <SizeControl label="استدارة الحقول (px)" min={0} max={30} value={(colors.input_radius as number) ?? 8} onChange={v => setValue('input_radius', v)} />
              <SizeControl label="المسافة بين الأقسام (px)" min={0} max={120} value={(colors.section_gap as number) ?? 0} onChange={v => setValue('section_gap', v)} />
              <SizeControl label="استدارة زوايا الأقسام (px)" min={0} max={60} value={(colors.section_radius as number) ?? 0} onChange={v => setValue('section_radius', v)} />
              <SizeControl label="سمك حدود الأقسام (px)" min={0} max={6} value={(colors.section_border_w as number) ?? 0} onChange={v => setValue('section_border_w', v)} />
              <SizeControl label="استدارة الصور (px)" min={0} max={60} value={(colors.image_radius as number) ?? 12} onChange={v => setValue('image_radius', v)} />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 10, marginTop: 10, background: 'rgba(0,0,0,0.2)', borderRadius: '0.6rem', padding: 12 }}>
              <div>
                <label style={{ ...S.label, color: '#94a3b8' }}>ظل البطاقات</label>
                <select value={String((colors as any).card_shadow || 'none')} onChange={e => setValue('card_shadow', e.target.value)} style={S.inp}>
                  <option value="none">بدون ظل</option>
                  <option value="soft">ظل ناعم</option>
                  <option value="medium">ظل متوسط</option>
                  <option value="strong">ظل قوي</option>
                </select>
              </div>
              <div>
                <label style={{ ...S.label, color: '#94a3b8' }}>محاذاة عناوين الأقسام</label>
                <select value={String((colors as any).title_align || 'center')} onChange={e => setValue('title_align', e.target.value)} style={S.inp}>
                  <option value="center">وسط</option>
                  <option value="right">يمين</option>
                  <option value="left">يسار</option>
                </select>
              </div>
              <ColorPicker label="خلفية الشارات" value={(colors.badge_bg as string) || ''} onChange={v => setValue('badge_bg', v)} />
              <ColorPicker label="لون حدود الأقسام" value={(colors.section_border as string) || ''} onChange={v => setValue('section_border', v)} />
            </div>
            <div style={{ fontSize: '0.72rem', color: '#64748b', background: 'rgba(0,0,0,0.25)', borderRadius: '0.6rem', padding: 12, marginTop: 12 }}>
              💾 بعد الانتهاء اضغط «حفظ الثيم» — تُحفظ كل هذه الإعدادات وتُطبق على الصفحة الحقيقية مباشرة. «المعاينة الحية» تعرض النتيجة قبل الحفظ.
            </div>
          </div>
        </div>
      )}

      {/* ── Live preview tab ── */}
      {tab === 'preview' && (
        <div style={S.card}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 12 }}>
            <div>
              <h3 style={{ color: 'white', fontWeight: 700, fontSize: '0.95rem', margin: 0 }}>👁️ معاينة حية — صفحة الحدث الحقيقية بالثيم الحالي</h3>
              <p style={{ color: '#64748b', fontSize: '0.78rem', marginTop: 4 }}>
                تعرض صفحة الحدث الفعلية ببياناتها الحقيقية مع تطبيق كل التغييرات مباشرة (قبل الحفظ). يتم التحديث تلقائياً أثناء التعديل.
              </p>
            </div>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <div style={{ display: 'flex', gap: 4, background: 'rgba(255,255,255,0.06)', padding: 4, borderRadius: '0.5rem' }}>
                <button onClick={() => setPreviewMode('dark')} style={{
                  padding: '0.35rem 0.9rem', borderRadius: '0.4rem', cursor: 'pointer', border: 'none', fontWeight: 600, fontSize: '0.82rem',
                  background: previewMode === 'dark' ? '#6C63FF' : 'transparent', color: previewMode === 'dark' ? 'white' : '#94a3b8',
                }}>🌙 ليلي</button>
                <button onClick={() => setPreviewMode('light')} style={{
                  padding: '0.35rem 0.9rem', borderRadius: '0.4rem', cursor: 'pointer', border: 'none', fontWeight: 600, fontSize: '0.82rem',
                  background: previewMode === 'light' ? '#6C63FF' : 'transparent', color: previewMode === 'light' ? 'white' : '#94a3b8',
                }}>☀️ نهاري</button>
              </div>
              <button
                onClick={() => setEditDirectly(v => !v)}
                style={{
                  padding: '0.35rem 0.9rem', borderRadius: '0.4rem', cursor: 'pointer', border: 'none', fontWeight: 700, fontSize: '0.82rem', whiteSpace: 'nowrap',
                  background: editDirectly ? '#f59e0b' : 'rgba(255,255,255,0.07)',
                  color: editDirectly ? '#1a1500' : '#94a3b8',
                  boxShadow: editDirectly ? '0 2px 10px rgba(245,158,11,0.4)' : 'none',
                }}
              >
                {editDirectly ? '✏️ التعديل المباشر مفعّل' : '✏️ تفعيل التعديل المباشر'}
              </button>
              <button style={S.btn('#6C63FF', true)} onClick={() => window.open(buildPreviewUrl(previewMode), '_blank')}>
                ↗ فتح المعاينة في تبويب جديد
              </button>
            </div>
          </div>

          {editDirectly && (
            <div style={{ background: 'rgba(245,158,11,0.12)', border: '1px solid rgba(245,158,11,0.45)', borderRadius: '0.6rem', padding: '0.6rem 0.9rem', marginBottom: 10, color: '#fcd34d', fontSize: '0.8rem', lineHeight: 1.6 }}>
              <strong>✏️ وضع التعديل المباشر</strong> — اضغط على أي عنصر داخل المعاينة (نص، زر، شعار، خلفية قسم) لتغيير نصّه أو لونه أو حجمه أو اتجاهه، وسيُنقل التعديل تلقائياً للوحة. اضغط على «💾 حفظ الثيم» لتثبيت كل شيء على الموقع الحقيقي.
            </div>
          )}

          <div style={{ border: '1px solid rgba(108,99,255,0.2)', borderRadius: '0.75rem', overflow: 'hidden', background: '#0a0915' }}>
            {previewSrc ? (
              <iframe
                key={previewSrc}
                src={previewSrc}
                title="Live theme preview"
                style={{ width: '100%', height: 640, border: 'none', background: '#0d0b1a' }}
              />
            ) : (
              <div style={{ padding: '3rem', textAlign: 'center', color: '#64748b' }}>
                جاري تجهيز المعاينة...
              </div>
            )}
          </div>
          <p style={{ color: '#475569', fontSize: '0.75rem', marginTop: 10, textAlign: 'center' }}>
            💡 إذا لم يظهر الشعار في المعاينة تأكد من رفعه في تبويب «محتوى الصفحة» (شعار الصفحة) وأضغط حفظ الثيم لتثبيت التغييرات على الموقع الحقيقي.
          </p>
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// HeroSwapEditor — استبدال الاختصار الكبير (S3) واسم الحدث بصور (رفع/رابط)
// مع التحكم بالأبعاد والاستدارة والهوامش بالبكسل — للتحكم من الأدمن.
// ─────────────────────────────────────────────────────────────────────────────
function HeroSwapRow({ colors, setValue, token, prefix, title, defW, defH }: {
  colors: Record<string, any>; setValue: (k: any, v: any) => void; token: string;
  prefix: string; title: string; defW: number; defH: number;
}) {
  const type = String(colors[`${prefix}_type`] || 'text');
  const img = String(colors[`${prefix}_image`] || '');
  const key = (k: string) => `${prefix}_${k}`;
  return (
    <div style={{ borderTop: '1px solid rgba(255,255,255,0.07)', paddingTop: 12, marginTop: 12 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
        <h4 style={{ color: 'white', fontWeight: 700, margin: 0, fontSize: '0.9rem' }}>{title}</h4>
        <div style={{ display: 'flex', gap: 6 }}>
          {[['text','🔤 نص'],['image','🖼️ صورة']].map(([val, lab]) => (
            <button key={val} onClick={() => setValue(key('type'), val)} style={{
              padding: '0.35rem 0.9rem', borderRadius: '0.45rem', cursor: 'pointer', fontWeight: 600, fontSize: '0.78rem', border: 'none',
              background: type === val ? '#6C63FF' : 'rgba(255,255,255,0.07)',
              color: type === val ? 'white' : '#94a3b8',
            }}>{lab}</button>
          ))}
        </div>
      </div>
      {type === 'image' && (
        <>
          <label style={S.label}>رابط الصورة (خارجي أو مرفوع)</label>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap', marginBottom: 12 }}>
            <input value={img} onChange={e => setValue(key('image'), e.target.value)} placeholder="https://.../logo.png أو /uploads/..." style={{ ...S.inp, maxWidth: 460 }} />
            <HeroBgUploadBtn accept="image/*" label="📤 رفع صورة من الجهاز" uploadingLabel="جار الرفع..." maxMB={15} token={token} onUploaded={url => setValue(key('image'), url)} />
          </div>
          {img && <img src={img} alt={title} style={{ maxHeight: 90, borderRadius: 8, marginBottom: 12, display: 'block' }} />}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 12 }}>
            <SizeControl label="العرض (px)" min={40} max={1200} value={Number(colors[key('image_w')]) || defW} onChange={v => setValue(key('image_w'), v)} />
            <SizeControl label="الارتفاع (px) — 0=تلقائي" min={0} max={800} value={Number(colors[key('image_h')]) || defH} onChange={v => setValue(key('image_h'), v)} />
            <SizeControl label="استدارة الصورة (px)" min={0} max={400} value={Number(colors[key('image_radius')]) ?? 0} onChange={v => setValue(key('image_radius'), v)} />
            <SizeControl label="إزاحة علوية (px)" min={-60} max={120} value={Number(colors[key('image_mt')]) ?? 0} onChange={v => setValue(key('image_mt'), v)} />
            <SizeControl label="إزاحة سفلية (px)" min={0} max={120} value={Number(colors[key('image_mb')]) ?? 16} onChange={v => setValue(key('image_mb'), v)} />
          </div>
        </>
      )}
    </div>
  );
}

function HeroSwapEditor({ colors, setValue, token }: {
  colors: Record<string, any>; setValue: (k: any, v: any) => void; token: string;
}) {
  return (
    <div style={S.card}>
      <h3 style={{ color: 'white', fontWeight: 700, marginBottom: 4, fontSize: '0.95rem' }}>🖼️ استبدال الاختصار (S3) واسم الحدث بصور</h3>
      <p style={{ color: '#64748b', fontSize: '0.78rem', marginBottom: 0, lineHeight: 1.7 }}>
        حوّل الاختصار الكبير (مثل S3) أو اسم الحدث من نص إلى صورة (رفع من الجهاز أو رابط)، واضبط أبعادها واستدارتها وموقعها بالبكسل. يمكنك أيضاً تعديل ذلك من وضع التعديل المباشر.
      </p>
      <HeroSwapRow colors={colors} setValue={setValue} token={token} prefix="hero_abbr" title="الاختصار الكبير (S3)" defW={220} defH={0} />
      <HeroSwapRow colors={colors} setValue={setValue} token={token} prefix="hero_name" title="اسم الحدث" defW={360} defH={0} />
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// HeroBgEditor — إعداد خلفية الـ Hero: صورة مرفوعة / صورة خارجية / فيديو مرفوع
// / فيديو يوتيوب / رابط خارجي، مع التغطية الشفافة وتحديد الموضع والاتجاهات.
// ─────────────────────────────────────────────────────────────────────────────
function HeroBgUploadBtn({ accept, label, uploadingLabel, onUploaded, maxMB, token }: {
  accept: string; label: string; uploadingLabel: string; maxMB: number; token: string; onUploaded: (url: string) => void;
}) {
  const [uploading, setUploading] = useState(false);
  const onChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > maxMB * 1024 * 1024) {
      alert(`حجم الملف كبير جداً. الحد الأقصى: ${maxMB}MB`);
      e.target.value = '';
      return;
    }
    setUploading(true);
    try {
      const { url } = await uploadMedia(file, token);
      onUploaded(url);
    } catch (err: any) {
      alert('تعذّر رفع الملف: ' + (err?.message || 'خطأ غير معروف'));
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };
  return (
    <label style={{ ...S.btn('#1a2744'), margin: 0, cursor: uploading ? 'wait' : 'pointer', opacity: uploading ? 0.7 : 1, textAlign: 'center' }}>
      {uploading ? uploadingLabel : label}
      <input type="file" accept={accept} onChange={onChange} disabled={uploading} style={{ display: 'none' }} />
    </label>
  );
}

const HERO_POSITIONS = [
  { value: 'center', label: 'منتصف' },
  { value: 'top', label: 'أعلى' },
  { value: 'bottom', label: 'أسفل' },
  { value: 'left', label: 'يسار' },
  { value: 'right', label: 'يمين' },
];

function HeroBgEditor({ colors, setValue, token }: {
  colors: Record<string, string | number | undefined>;
  setValue: (k: any, v: any) => void;
  token: string;
}) {
  const type = (colors.hero_bg_type as string) || 'none';
  const image = (colors.hero_bg_image as string) || '';
  const video = (colors.hero_bg_video as string) || '';
  const youtube = (colors.hero_bg_youtube as string) || '';
  const overlay = (colors.hero_bg_overlay as string) || 'rgba(13,11,26,0.55)';
  const pos = (colors.hero_bg_pos as string) || 'center';
  const align = (colors.hero_align as string) || 'center';
  const y = (colors.hero_y as string) || 'center';

  const youtubeEmbed = (src: string) => {
    const m = (src || '').match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{6,})/);
    const id = m ? m[1] : (src || '').trim();
    return id ? `https://www.youtube.com/embed/${id}` : '';
  };

  return (
    <div style={S.card}>
      <h3 style={{ color: 'white', fontWeight: 700, marginBottom: 4, fontSize: '0.95rem' }}>🎬 خلفية الـ Hero (أعلى الصفحة)</h3>
      <p style={{ color: '#64748b', fontSize: '0.78rem', marginBottom: 14, lineHeight: 1.7 }}>
        اختر خلفية لقسم الـ Hero: <strong style={{ color: '#a5b4fc' }}>صورة</strong> مرفوعة من جهازك أو <strong style={{ color: '#a5b4fc' }}>خارجية</strong>،
        <strong style={{ color: '#a5b4fc' }}> فيديو</strong> مرفوع أو <strong style={{ color: '#a5b4fc' }}>يوتيوب</strong> أو أي رابط خارجي.
        تظهر النتيجة فوراً في تبويب «معاينة حية».
      </p>

      <div style={{ marginBottom: 14 }}>
        <label style={{ ...S.label, color: '#94a3b8' }}>نوع الخلفية</label>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: 8 }}>
          {([
            ['none', 'بدون خلفية'],
            ['image', '🖼️ صورة'],
            ['video', '🎞️ فيديو'],
            ['youtube', '▶️ يوتيوب'],
          ] as const).map(([val, label]) => (
            <button key={val} onClick={() => setValue('hero_bg_type', val)} style={{
              padding: '0.6rem', borderRadius: '0.55rem', cursor: 'pointer', border: type === val ? '1.5px solid #6C63FF' : '1px solid rgba(255,255,255,0.1)',
              background: type === val ? 'rgba(108,99,255,0.22)' : 'rgba(255,255,255,0.05)', color: type === val ? 'white' : '#94a3b8', fontWeight: 600, fontSize: '0.82rem',
            }}>
              {label}
            </button>
          ))}
        </div>
      </div>

      {(type === 'image' || type === 'video' || type === 'youtube') && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {type === 'image' && (
            <>
              <div>
                <label style={{ ...S.label, color: '#94a3b8' }}>رابط الصورة (خارجي أو مرفوع)</label>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                  <input value={image} onChange={e => setValue('hero_bg_image', e.target.value)} placeholder="https://example.com/bg.jpg أو /uploads/..." style={{ ...S.inp, maxWidth: 460 }} />
                  <HeroBgUploadBtn accept="image/*" label="📤 رفع صورة من الجهاز" uploadingLabel="جار الرفع..." maxMB={15} token={token} onUploaded={url => setValue('hero_bg_image', url)} />
                </div>
              </div>
              {image && (
                <div style={{ borderRadius: '0.6rem', overflow: 'hidden', border: '1px solid rgba(255,255,255,0.12)', background: '#0d0b1a', maxWidth: 520 }}>
                  <img src={image} alt="معاينة خلفية الـ Hero" style={{ width: '100%', maxHeight: 220, objectFit: 'cover', display: 'block' }} />
                </div>
              )}
            </>
          )}

          {type === 'video' && (
            <>
              <div>
                <label style={{ ...S.label, color: '#94a3b8' }}>رابط الفيديو المباشر (mp4 / webm — يُشغَّل تلقائياً وبلا صوت)</label>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                  <input value={video} onChange={e => setValue('hero_bg_video', e.target.value)} placeholder="https://example.com/hero.mp4 أو /uploads/..." style={{ ...S.inp, maxWidth: 460 }} />
                  <HeroBgUploadBtn accept="video/*" label="📤 رفع فيديو من الجهاز" uploadingLabel="⏳ جار رفع الفيديو..." maxMB={200} token={token} onUploaded={url => setValue('hero_bg_video', url)} />
                </div>
                <div style={{ fontSize: '0.7rem', color: '#475569', marginTop: 4 }}>الفيديو يعمل كخلفية بلا صوت وبتكرار تلقائي حتى تنتقل الشاشة إلى الأقسام التالية.</div>
              </div>
              {video && (
                <video src={video} muted autoPlay loop playsInline style={{ width: '100%', maxWidth: 520, maxHeight: 220, borderRadius: '0.6rem', border: '1px solid rgba(255,255,255,0.12)', background: '#0d0b1a' }} />
              )}
            </>
          )}

          {type === 'youtube' && (
            <>
              <div>
                <label style={{ ...S.label, color: '#94a3b8' }}>رابط يوتيوب أو معرّف الفيديو</label>
                <input value={youtube} onChange={e => setValue('hero_bg_youtube', e.target.value)} placeholder="https://www.youtube.com/watch?v=VIDEO_ID أو VIDEO_ID"
                  dir="ltr" style={{ ...S.inp, maxWidth: 460 }} />
                <div style={{ fontSize: '0.7rem', color: '#475569', marginTop: 4 }}>يمكن لصق رابط `youtube.com/watch` أو `youtu.be` أو أي رابط يدعم التضمين.</div>
              </div>
              {youtubeEmbed(youtube) && (
                <div style={{ borderRadius: '0.6rem', overflow: 'hidden', border: '1px solid rgba(255,255,255,0.12)', maxWidth: 520, aspectRatio: '16/9', background: '#0d0b1a' }}>
                  <iframe src={youtubeEmbed(youtube) + '?autoplay=0&mute=1&controls=1&rel=0'} title="معاينة يوتيوب" style={{ width: '100%', height: '100%', border: 'none' }} allowFullScreen />
                </div>
              )}
            </>
          )}

          {/* التغطية الشفافة + الموضع + الاتجاهات */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 12, background: 'rgba(0,0,0,0.2)', borderRadius: '0.6rem', padding: 12 }}>
            <div style={{ maxWidth: 460 }}>
              <ColorPicker label="لون التغطية الشفافة فوق الخلفية (وضوح النص)" value={overlay} onChange={v => setValue('hero_bg_overlay', v)} />
              <div style={{ display: 'flex', gap: 6, marginTop: 6, flexWrap: 'wrap' }}>
                {['rgba(13,11,26,0.55)', 'rgba(13,11,26,0.75)', 'rgba(13,11,26,0.35)', 'transparent'].map(o => (
                  <button key={o} onClick={() => setValue('hero_bg_overlay', o)} style={{
                    padding: '0.25rem 0.6rem', borderRadius: '0.35rem', cursor: 'pointer', border: overlay === o ? '1.5px solid #6C63FF' : '1px solid rgba(255,255,255,0.15)',
                    background: 'rgba(255,255,255,0.05)', color: overlay === o ? 'white' : '#94a3b8', fontSize: '0.7rem',
                  }}>
                    {o === 'transparent' ? 'بدون تغطية' : o}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label style={{ ...S.label, color: '#94a3b8' }}>موضع الصورة/الفيديو في الخلفية</label>
              <select value={pos} onChange={e => setValue('hero_bg_pos', e.target.value)} style={S.inp}>
                {HERO_POSITIONS.map(p => <option key={p.value} value={p.value}>{p.label}</option>)}
              </select>
            </div>
            <div>
              <label style={{ ...S.label, color: '#94a3b8' }}>محاذاة محتوى الـ Hero</label>
              <select value={align} onChange={e => setValue('hero_align', e.target.value)} style={S.inp}>
                <option value="center">وسط</option>
                <option value="right">يمين</option>
                <option value="left">يسار</option>
              </select>
            </div>
            <div>
              <label style={{ ...S.label, color: '#94a3b8' }}>موقع المحتوى عمودياً</label>
              <select value={y} onChange={e => setValue('hero_y', e.target.value)} style={S.inp}>
                <option value="center">وسط</option>
                <option value="top">أعلى</option>
                <option value="bottom">أسفل</option>
              </select>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}