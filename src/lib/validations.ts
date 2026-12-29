import { z } from "zod";
import { SITE_CONFIG } from "./site-config";

const phoneSchema = z
  .string()
  .trim()
  .min(9, "Nomor handphone minimal 9 digit")
  .max(20, "Nomor handphone terlalu panjang")
  .regex(/^[0-9+\-\s()]+$/, "Format nomor handphone tidak valid");

export const createDonationSchema = z.object({
  programSlug: z.string().trim().min(1, "Pilih program wakaf terlebih dahulu"),
  donorName: z
    .string()
    .trim()
    .min(2, "Nama lengkap minimal 2 karakter")
    .max(100, "Nama terlalu panjang"),
  donorEmail: z.string().trim().email("Format email tidak valid"),
  donorPhone: phoneSchema,
  amount: z.coerce
    .number()
    .int("Nominal harus berupa angka bulat")
    .min(
      SITE_CONFIG.donation.minAmount,
      `Minimal wakaf adalah Rp${SITE_CONFIG.donation.minAmount.toLocaleString("id-ID")}`,
    )
    .max(1_000_000_000, "Nominal melebihi batas transaksi tunggal"),
  isAnonymous: z.boolean().optional().default(false),
  donorPrayer: z
    .string()
    .trim()
    .max(300, "Doa maksimal 300 karakter")
    .optional()
    .default(""),
  referralCode: z
    .string()
    .trim()
    .max(32, "Kode relawan terlalu panjang")
    .optional()
    .default(""),
});

export type CreateDonationInput = z.infer<typeof createDonationSchema>;

export const createReminderSchema = z
  .object({
    donorName: z.string().trim().min(2, "Isi nama lengkap Anda").max(100),
    email: z.string().trim().email("Format email tidak valid").optional().or(z.literal("")),
    phone: phoneSchema.optional().or(z.literal("")),
    programSlug: z.string().trim().optional(),
    suggestedAmount: z.coerce
      .number()
      .int()
      .min(SITE_CONFIG.donation.minAmount, "Minimal nominal Rp10.000")
      .default(25_000),
    frequency: z.enum(["daily", "weekly", "monthly"]).default("daily"),
    channel: z.enum(["whatsapp", "email", "both"]).default("whatsapp"),
    preferredTimeWib: z
      .string()
      .regex(/^\d{2}:\d{2}$/, "Format jam harus HH:MM (WIB)")
      .default("04:30"),
  })
  .refine(
    (data) => {
      if (data.channel === "whatsapp") return Boolean(data.phone);
      if (data.channel === "email") return Boolean(data.email);
      return Boolean(data.phone && data.email);
    },
    {
      message: "Lengkapi nomor WhatsApp atau email sesuai kanal pengingat pilihan Anda",
      path: ["channel"],
    },
  );

export type CreateReminderInput = z.infer<typeof createReminderSchema>;

export const contactFormSchema = z.object({
  name: z.string().trim().min(2, "Nama minimal 2 karakter").max(100),
  email: z.string().trim().email("Format email tidak valid"),
  phone: phoneSchema.optional().or(z.literal("")),
  subject: z.string().trim().min(3, "Subjek minimal 3 karakter").max(150),
  message: z.string().trim().min(10, "Pesan minimal 10 karakter").max(2000),
});

export type ContactFormInput = z.infer<typeof contactFormSchema>;
