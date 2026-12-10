import { z } from 'zod';

export const ALLOWED_IMAGE_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
] as const;

export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

export const ItemCategorySchema = z.enum([
  'smartphone',
  'wallet',
  'charger',
  'keys',
  'id_card',
  'earbuds',
  'other',
]);

export type ItemCategory = z.infer<typeof ItemCategorySchema>;

export const ReportTypeSchema = z.enum(['LOST', 'FOUND']);
export type ReportType = z.infer<typeof ReportTypeSchema>;

export const CoordinatesSchema = z.object({
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
  label: z.string().min(2).max(120).optional(),
});

export type Coordinates = z.infer<typeof CoordinatesSchema>;

export const HiddenVaultClueSchema = z.object({
  key: z.string().min(1).max(40),
  prompt: z.string().min(5).max(180),
  answer: z.string().min(1).max(120),
});

export type HiddenVaultClue = z.infer<typeof HiddenVaultClueSchema>;

export const ItemSubmissionSchema = z
  .object({
    reportType: ReportTypeSchema,
    title: z.string().trim().min(3, 'Title must be at least 3 characters').max(100),
    description: z
      .string()
      .trim()
      .min(10, 'Description must be at least 10 characters')
      .max(600),
    category: ItemCategorySchema,
    colorTags: z.array(z.string().trim().toLowerCase().min(2)).max(6).default([]),
    coordinates: CoordinatesSchema,
    timestamp: z.number().int().positive(),
    imageUrl: z.string().optional(),
    blurredImageUrl: z.string().optional(),
    alternateContactEmail: z.string().trim().max(120).optional(),
    safeZoneName: z.string().trim().max(120).optional(),
    hiddenVaultClues: z.array(HiddenVaultClueSchema).max(5).optional(),
  })
  .superRefine((data, ctx) => {
    if (data.reportType === 'FOUND' && (!data.hiddenVaultClues || data.hiddenVaultClues.length < 3)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'FOUND items require at least 3 hidden vault clues for ownership verification.',
        path: ['hiddenVaultClues'],
      });
    }
  });

export type ItemSubmission = z.infer<typeof ItemSubmissionSchema>;

export interface StoredItem extends ItemSubmission {
  id: string;
  status: 'OPEN' | 'CLAIMED';
  createdAt: number;
}

export interface PublicItemDTO {
  id: string;
  reportType: ReportType;
  title: string;
  description: string;
  category: ItemCategory;
  colorTags: string[];
  coordinates: Coordinates;
  timestamp: number;
  blurredImageUrl?: string;
  safeZoneName?: string;
  status: 'OPEN' | 'CLAIMED';
  createdAt: number;
}

export interface FileValidationResult {
  valid: boolean;
  error?: string;
}

/** Validates uploaded image file MIME type and size before Canvas processing. */
export function validateImageFile(file: { type: string; size: number }): FileValidationResult {
  const isAllowedMime = (ALLOWED_IMAGE_MIME_TYPES as readonly string[]).includes(file.type);
  if (!isAllowedMime) {
    return {
      valid: false,
      error: 'Unsupported file type. Please upload a JPEG, PNG, or WebP image.',
    };
  }
  if (file.size <= 0 || file.size > MAX_IMAGE_SIZE_BYTES) {
    return {
      valid: false,
      error: 'Image size must be between 1 byte and 5 MB.',
    };
  }
  return { valid: true };
}
