import { z } from 'zod';

const imageRefSchema = z
  .string()
  .min(1)
  .refine((value) => {
    const raw = value.trim();
    if (!raw) return false;

    // Allow local static assets (Next.js public/)
    if (raw.startsWith('/')) return true;

    // Allow remote URLs
    try {
      const url = new URL(raw);
      return url.protocol === 'http:' || url.protocol === 'https:';
    } catch {
      return false;
    }
  }, 'Invalid image URL');

export const placeSchema = z.object({
  name: z.string().min(2),
  description: z.string().min(100),
  history: z.string().min(20),
  bestTimeToVisit: z.string().min(3),
  travelTips: z.string().min(10),
  location: z.string().min(3),
  images: z.array(imageRefSchema).min(1)
});

export const villageSchema = z.object({
  name: z.string().min(2),
  description: z.string().min(20),
  mainCrops: z.array(z.string().min(2)).min(1),
  lifestyle: z.string().min(20),
  nearbyAttractions: z.array(z.string().min(2)).min(1),
  image: imageRefSchema.optional()
});

export const templeSchema = z.object({
  name: z.string().min(2),
  history: z.string().min(20),
  mythology: z.string().min(20),
  festivals: z.string().min(10),
  importance: z.string().min(10),
  image: imageRefSchema.optional()
});

export const productSchema = z.object({
  name: z.string().min(2),
  description: z.string().min(20),
  price: z.number().min(1),
  stock: z.number().min(0),
  image: imageRefSchema
});

export const orderSchema = z.object({
  customerName: z.string().min(2),
  phone: z.string().min(7),
  address: z.string().min(10),
  notes: z.string().optional(),
  items: z
    .array(
      z.object({
        productId: z.string().min(2),
        name: z.string().min(2),
        price: z.number().min(1),
        quantity: z.number().min(1)
      })
    )
    .min(1),
  total: z.number().min(1)
});

export const userSchema = z.object({
  uid: z.string().min(2),
  name: z.string().min(2),
  email: z.string().email(),
  role: z.enum(['user', 'admin']).optional()
});

export const pageSchema = z.object({
  title: z.string().min(2),
  slug: z
    .string()
    .min(2)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Slug must be lowercase and URL-safe (a-z, 0-9, -)'),
  summary: z.string().max(240).optional(),
  content: z.string().min(10),
  heroImage: imageRefSchema.optional(),
  status: z.enum(['draft', 'published']).default('draft')
});

export const leadSchema = z.object({
  name: z.string().min(2),
  email: z.string().email().optional(),
  phone: z.string().min(7).optional(),
  message: z.string().max(5000).optional(),
  source: z.string().max(200).optional(),
  status: z.enum(['new', 'contacted', 'qualified', 'lost', 'won']).optional(),
  notes: z.string().max(5000).optional()
});

