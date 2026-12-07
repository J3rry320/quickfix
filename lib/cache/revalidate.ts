import { revalidatePath, revalidateTag } from "next/cache";

const IMMEDIATE_EXPIRE = { expire: 0 } as const;

/**
 * Invalidate cached brand catalogue entries, sitemaps, and LLM manifests immediately.
 */
export function revalidateBrandTags(slug?: string): void {
  revalidateTag("brands", IMMEDIATE_EXPIRE);
  revalidateTag("sitemap", IMMEDIATE_EXPIRE);
  revalidateTag("llms", IMMEDIATE_EXPIRE);
  if (slug) {
    revalidateTag(`brand-${slug}`, IMMEDIATE_EXPIRE);
    revalidateTag(`models-${slug}`, IMMEDIATE_EXPIRE);
  }
}

/**
 * Invalidate cached device model entries, parent brand models, sitemaps, and LLM manifests immediately.
 */
export function revalidateModelTags(slug?: string, brandSlug?: string): void {
  revalidateTag("models", IMMEDIATE_EXPIRE);
  revalidateTag("popular-models", IMMEDIATE_EXPIRE);
  revalidateTag("sitemap", IMMEDIATE_EXPIRE);
  revalidateTag("llms", IMMEDIATE_EXPIRE);
  if (slug) {
    revalidateTag(`model-${slug}`, IMMEDIATE_EXPIRE);
  }
  if (brandSlug) {
    revalidateTag(`models-${brandSlug}`, IMMEDIATE_EXPIRE);
    revalidateTag(`brand-${brandSlug}`, IMMEDIATE_EXPIRE);
  }
}

/**
 * Invalidate cached repair service entries, sitemaps, and LLM manifests immediately.
 */
export function revalidateServiceTags(slug?: string): void {
  revalidateTag("services", IMMEDIATE_EXPIRE);
  revalidateTag("sitemap", IMMEDIATE_EXPIRE);
  revalidateTag("llms", IMMEDIATE_EXPIRE);
  if (slug) {
    revalidateTag(`service-${slug}`, IMMEDIATE_EXPIRE);
  }
}

/**
 * Invalidate cached blog entries, sitemaps, and LLM manifests immediately.
 */
export function revalidateBlogTags(slug?: string): void {
  revalidateTag("blogs", IMMEDIATE_EXPIRE);
  revalidateTag("sitemap", IMMEDIATE_EXPIRE);
  revalidateTag("llms", IMMEDIATE_EXPIRE);
  if (slug) {
    revalidateTag(`blog-${slug}`, IMMEDIATE_EXPIRE);
  }
}

/**
 * Invalidate cached approved review aggregates across pages.
 */
export function revalidateReviewTags(): void {
  revalidateTag("reviews", IMMEDIATE_EXPIRE);
  revalidatePath("/[locale]/reviews", "page");
}
