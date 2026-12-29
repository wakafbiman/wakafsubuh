import { z } from "zod";

export const impactMetricSchema = z.object({
  label: z.string().trim().min(1).max(80),
  value: z.string().trim().min(1).max(80),
});

export const adminProgramSchema = z.object({
  id: z.string().uuid().optional(),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(100)
    .regex(/^[a-z0-9-]+$/, "Slug hanya boleh huruf kecil, angka, dan tanda hubung"),
  title: z.string().trim().min(3, "Judul minimal 3 karakter").max(120),
  category: z.enum(["sosial", "produktif"]),
  summary: z.string().trim().min(10, "Ringkasan minimal 10 karakter").max(400),
  description: z.string().trim().max(5000).optional().default(""),
  target_amount: z.coerce.number().int().min(0),
  impact_metrics: z.array(impactMetricSchema).optional().default([]),
  is_featured: z.boolean().optional().default(false),
  is_active: z.boolean().optional().default(true),
  sort_order: z.coerce.number().int().optional().default(0),
});

export const adminArticleSchema = z.object({
  id: z.string().uuid().optional(),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(140)
    .regex(/^[a-z0-9-]+$/, "Slug hanya boleh huruf kecil, angka, dan tanda hubung"),
  title: z.string().trim().min(5, "Judul minimal 5 karakter").max(180),
  excerpt: z.string().trim().min(10, "Ringkasan minimal 10 karakter").max(400),
  content_md: z.string().trim().min(20, "Konten artikel minimal 20 karakter"),
  cover_image_url: z
    .string()
    .trim()
    .refine(
      (val) => val === "" || /^(\/|https?:\/\/).+/i.test(val),
      "URL foto harus diawali / atau http:// atau https://",
    )
    .nullable()
    .optional()
    .transform((val) => (val && val.length > 0 ? val : null)),
  category: z.string().trim().min(2).max(60).default("Penyaluran"),
  status: z.enum(["draft", "published"]).default("draft"),
});

export const adminReportSchema = z.object({
  id: z.string().uuid().optional(),
  report_year: z.coerce.number().int().min(2015).max(2100),
  title: z.string().trim().min(5).max(180),
  description: z.string().trim().max(500).optional().default(""),
  pdf_url: z.string().trim().url("URL PDF tidak valid"),
  is_published: z.boolean().optional().default(true),
});

const hexColorRegex = /^#[0-9A-Fa-f]{6}$/;

export const adminReceiptSettingsSchema = z.object({
  email_enabled: z.boolean(),
  email_subject: z.string().trim().min(3, "Subjek email minimal 3 karakter").max(200),
  email_header_title: z.string().trim().min(2, "Judul header minimal 2 karakter").max(120),
  email_header_subtitle: z.string().trim().min(2, "Subjudul header minimal 2 karakter").max(120),
  email_logo_url: z
    .string()
    .trim()
    .refine(
      (val) => val === "" || /^https?:\/\/.+/i.test(val),
      "URL logo harus diawali http:// atau https://",
    )
    .nullable()
    .optional()
    .transform((val) => (val && val.length > 0 ? val : null)),
  email_primary_color: z.string().trim().regex(hexColorRegex, "Warna hex tidak valid (contoh: #0B2E33)"),
  email_accent_color: z.string().trim().regex(hexColorRegex, "Warna hex tidak valid (contoh: #D9822B)"),
  email_greeting: z.string().trim().min(2).max(200),
  email_body_intro: z.string().trim().min(5).max(1000),
  email_closing_doa: z.string().trim().min(5).max(1000),
  email_footer_note: z.string().trim().min(2).max(500),
  email_cta_label: z.string().trim().min(2).max(120),
  email_show_prayer: z.boolean(),

  wa_enabled: z.boolean(),
  wa_provider: z.enum(["fonnte", "qontak", "custom"]),
  wa_message_template: z.string().trim().min(10, "Template WhatsApp minimal 10 karakter").max(2000),
  wa_qontak_template_id: z
    .string()
    .trim()
    .max(120)
    .nullable()
    .optional()
    .transform((val) => (val && val.length > 0 ? val : null)),
  wa_qontak_channel_id: z
    .string()
    .trim()
    .max(120)
    .nullable()
    .optional()
    .transform((val) => (val && val.length > 0 ? val : null)),
});

export const adminTestReceiptSchema = z.object({
  channel: z.enum(["email", "whatsapp"]),
  target: z.string().trim().min(3, "Tujuan pengiriman wajib diisi").max(160),
  settings: adminReceiptSettingsSchema.optional(),
});

export const adminVolunteerSchema = z.object({
  id: z.string().uuid().optional(),
  code: z
    .string()
    .trim()
    .max(32)
    .optional()
    .transform((v) => (v ? v.toUpperCase().replace(/[^A-Z0-9-]/g, "") : "")),
  full_name: z.string().trim().min(2, "Nama relawan minimal 2 karakter").max(120),
  team_name: z
    .string()
    .trim()
    .min(2, "Nama tim wajib diisi (contoh: C101)")
    .max(40)
    .transform((v) => v.toUpperCase().replace(/\s+/g, "")),
  phone: z
    .string()
    .trim()
    .max(24)
    .nullable()
    .optional()
    .transform((v) => (v && v.length > 0 ? v : null)),
  email: z
    .string()
    .trim()
    .max(120)
    .nullable()
    .optional()
    .transform((v) => (v && v.length > 0 ? v : null)),
  target_amount: z.coerce.number().int().min(0).optional().default(0),
  is_active: z.boolean().optional().default(true),
  notes: z
    .string()
    .trim()
    .max(400)
    .nullable()
    .optional()
    .transform((v) => (v && v.length > 0 ? v : null)),
});

export const adminBulkVolunteersSchema = z.object({
  mode: z.literal("bulk"),
  rows: z.array(adminVolunteerSchema).min(1, "Minimal 1 baris relawan").max(1000),
});
