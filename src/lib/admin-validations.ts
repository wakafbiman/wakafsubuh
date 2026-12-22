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
