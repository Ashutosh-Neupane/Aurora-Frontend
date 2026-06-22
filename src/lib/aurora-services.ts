/**
 * Server-side (and shared) helpers for fetching services & products.
 *
 * Uses auroraCall so routing (direct vs proxy), CSRF, and session cookies
 * are handled in one place. Both server components (RSC) and client
 * components can import from here.
 */

import { auroraCall } from "@/lib/aurora";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------
export type AuroraServiceSummary = {
  item_code: string;
  slug: string;
  service_name: string;
  category: string;
  price?: number;
  uom?: string;
  image: string;
  description: string;
  is_active?: boolean;
};

export type AuroraServiceDetail = AuroraServiceSummary & {
  introduction?: string;
  whats_included: Array<{
    category: string;
    description: string;
  }>;
  faq: Array<{
    question: string;
    answer: string;
  }>;
  why_choose_us?: {
    description: string;
    highlights: string[];
  };
  service_area?: {
    region: string;
    suburbs_count: number;
    covered_areas: string[];
  };
  contact?: {
    phone: string;
    email: string;
    website: string;
    note: string;
  };
};

export type AuroraProduct = {
  item_code: string;
  item_name: string;
  price: number;
  image: string;
  short_description: string;
  category: string;
  features?: string;
  is_active?: boolean;
};

// ---------------------------------------------------------------------------
// API calls
// ---------------------------------------------------------------------------

/** Fetch all active services, optionally filtered by category. */
export async function getAuroraServices(
  category?: string
): Promise<AuroraServiceSummary[]> {
  try {
    const params = category ? { category } : {};
    const res = await auroraCall<{ services: AuroraServiceSummary[]; count: number }>(
      "get_services",
      params
    );
    return res?.services ?? [];
  } catch (err) {
    console.error("[aurora-services] getAuroraServices failed:", err);
    return [];
  }
}

/** Fetch a single service by URL slug. Returns null on error / not found. */
export async function getAuroraService(
  slug: string
): Promise<AuroraServiceDetail | null> {
  if (!slug) return null;
  try {
    const res = await auroraCall<AuroraServiceDetail>("get_service", { slug });
    return res ?? null;
  } catch (err) {
    console.error(`[aurora-services] getAuroraService("${slug}") failed:`, err);
    return null;
  }
}

/** Fetch all active products. */
export async function getAuroraProducts(): Promise<AuroraProduct[]> {
  try {
    const res = await auroraCall<{ products: AuroraProduct[]; count: number }>(
      "get_products"
    );
    return res?.products ?? [];
  } catch (err) {
    console.error("[aurora-services] getAuroraProducts failed:", err);
    return [];
  }
}

// ---------------------------------------------------------------------------
// Utility — pick featured services by slug priority
// ---------------------------------------------------------------------------
export function getFeaturedAuroraServices(
  services: AuroraServiceSummary[],
  fallbackCount = 6
): AuroraServiceSummary[] {
  const priority = [
    "office-cleaning",
    "commercial-cleaning",
    "gym-cleaning",
    "restaurant-cafe-cleaning",
    "medical-cleaning",
    "warehouse-cleaning",
    "aged-care-disability-homes-cleaning",
    "childcare-cleaning",
  ];

  const bySlug = new Map(services.map((s) => [s.slug, s]));
  const featured: AuroraServiceSummary[] = [];
  const seen = new Set<string>();

  for (const slug of priority) {
    if (featured.length >= fallbackCount) break;
    const s = bySlug.get(slug);
    if (s && !seen.has(slug)) {
      featured.push(s);
      seen.add(slug);
    }
  }

  for (const s of services) {
    if (featured.length >= fallbackCount) break;
    if (!seen.has(s.slug)) {
      featured.push(s);
      seen.add(s.slug);
    }
  }

  return featured.slice(0, fallbackCount);
}
